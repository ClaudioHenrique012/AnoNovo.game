const express = require('express');
const http = require('http');
const crypto = require('crypto');
const os = require('os');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const { rounds, buildGameRounds, buildComposition, typeLabels, remainingGeneral, clearHistory } = require('./data/game');
const { suggestions } = require('./data/rounds');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 2e6 });
app.use(express.static('public'));
app.get('/api/info', (_req, res) => res.json({ suggestions, rounds: 20 }));
app.get('/api/qr', async (req, res) => { try { const host = ['localhost','127.0.0.1','::1'].includes(req.hostname) ? `${getLocalAddress()}:${server.address()?.port || port}` : req.get('host'); const link = `http://${host}/?room=${room.code}`; res.type('png').send(await QRCode.toBuffer(link, { width:280, margin:1, color:{dark:'#151313',light:'#ffffff'} })); } catch { res.sendStatus(500); } });

const room = { code: makeCode(), host: null, hostToken: null, players: new Map(), plannedTypes: buildComposition(), index: -1, phase: 'lobby', endsAt: null, answers: {}, votes: {}, answerMeta: {}, previousRanks: {}, roundPoints: {}, revealStep: 1, message: '' };
let timer = null;
let revealTimer = null;
function speedBonus(elapsed,duration){if(duration<=0)return 0;return Math.max(0,Math.min(50,Math.floor(50*(1-Math.max(0,elapsed)/duration))));}
function makeCode() { return [...crypto.randomBytes(4)].map(n=>String.fromCharCode(65+n%26)).join(''); }
function shuffleGameRounds() { room.plannedTypes=buildComposition();rounds.splice(0,rounds.length); }
function rankPlayers() { return [...room.players.values()].sort((a,b) => b.score-a.score || a.name.localeCompare(b.name, 'pt-BR')); }
function publicRound(forId) {
  if (room.index < 0 || room.index >= rounds.length) return null;
  const r = rounds[room.index];
  const out = { id:r.id, type:r.type, title:r.title, question:r.question, seconds:r.seconds, multiplier:r.multiplier || 1 };
  if (['quiz','truth','music','emoji','blurred'].includes(r.type)) out.options = r.options;
  if (r.type === 'moreless') out.unit=r.unit;
  if (r.type === 'emoji') out.category=r.category;
  if (r.type === 'blurred') { out.image=r.image;out.revealStep=room.revealStep; }
  if (r.type === 'who' && forId===room.host) { out.clues=r.clues;out.revealStep=room.revealStep; }
  return out;
}
function publicState(forId) {
  const p = room.players.get(forId);
  const players = rankPlayers().map((x, i) => ({ id:x.id, name:x.name, avatar:x.avatar, photo:x.photo||null, paid:x.paid, score:x.score, rank:i+1, change: room.previousRanks[x.id] == null ? 0 : room.previousRanks[x.id]-i-1 }));
  const state = { code:room.code, host:room.host, phase:room.phase, roundIndex:room.index, roundCount:room.plannedTypes.length||20, round:publicRound(forId), endsAt:room.endsAt, podiumStep:room.podiumStep||0, players, prize: [...room.players.values()].filter(x => x.paid).length*10, message:room.message, composition:room.phase==='lobby'?room.plannedTypes.map(type=>({type,label:typeLabels[type]||type})):null, quizRemaining:remainingGeneral(), me:p ? { id:p.id, name:p.name, avatar:p.avatar, photo:p.photo||null, paid:p.paid, score:p.score, rank:players.find(x=>x.id===p.id)?.rank, submitted:!!room.answers[p.id], voted:!!room.votes[p.id] } : null };
  if (room.phase === 'results' || room.phase === 'podium') {
    state.results = resultData();
    state.pointsByPlayer=room.roundPoints||{};
    if (rounds[room.index]?.type === 'quiz') state.correctAnswer = rounds[room.index].answer;
  }
  if (room.phase === 'lobby') state.suggestions = suggestions;
  if (['question','voting'].includes(room.phase)) state.submittedIds=Object.keys(room.answers);
  if (room.phase === 'question' && rounds[room.index]?.type === 'drawing') state.liveDrawings=Object.values(room.answers).map(a=>({image:a.image}));
  if (room.phase === 'question' && rounds[room.index]?.type === 'open') state.liveAnswers=Object.values(room.answers).map(a=>({text:a.text}));
  if (room.phase === 'voting' && ['open','drawing'].includes(rounds[room.index]?.type)) {
    const counts={};Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1);
    state.votedIds=Object.keys(room.votes);
    state.entries = Object.entries(room.answers).filter(([id])=>id!==forId).map(([id,a])=>({id,text:a.text,image:a.image,votes:counts[id]||0}));
  }
  if (room.phase === 'voting') state.votedIds = Object.keys(room.votes);
  return state;
}
function emitState() { for (const p of room.players.values()) io.to(p.socketId).emit('state', publicState(p.id)); if (room.host) io.to(room.host).emit('state', publicState(room.host)); }
function playerPayloads() { return [...room.players.values()]; }
function resultData() {
  const r = rounds[room.index]; if (!r) return null;
  const counts = {};
  for (const v of Object.values(room.votes)) counts[v] = (counts[v] || 0) + 1;
  if (r.type === 'quiz') {
    const correctIds=Object.entries(room.answers).filter(([,a])=>a.value===r.answer).map(([id])=>id);
    const wrongChoices=Object.entries(room.answers).filter(([,a])=>a.value!==r.answer).reduce((groups,[id,a])=>{const player=room.players.get(id);if(!player)return groups;groups[a.value]??={option:a.value,count:0,players:[]};groups[a.value].count++;groups[a.value].players.push({id,name:player.name,avatar:player.avatar,photo:player.photo||null});return groups;},{});
    return { correct:r.answer, correctCount:correctIds.length, answers:Object.keys(room.answers).length, correctIds, wrongChoices:Object.values(wrongChoices).sort((a,b)=>b.count-a.count) };
  }
  if (['truth','music','emoji','blurred'].includes(r.type)) {
    const correctIds=Object.entries(room.answers).filter(([,answer])=>answer.value===r.answer).map(([id])=>id);
    return {correct:r.answer,correctIds,correctCount:correctIds.length,answers:Object.keys(room.answers).length,revealStep:room.revealStep,artist:r.artist||null};
  }
  if (r.type==='moreless') {
    const guesses=Object.entries(room.answers).map(([id,answer])=>{const player=room.players.get(id);return player?{id,name:player.name,avatar:player.avatar,photo:player.photo||null,guess:answer.value,distance:Math.abs(answer.value-r.answer)}:null;}).filter(Boolean).sort((a,b)=>a.distance-b.distance||a.guess-b.guess);
    return {answer:r.answer,unit:r.unit,guesses:guesses.slice(0,5),winnerIds:guesses.filter(g=>g.distance===guesses[0]?.distance).map(g=>g.id)};
  }
  if (r.type==='who' || r.type==='quote') {
    const counts={};Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1);
    const correctIds=Object.entries(room.votes).filter(([,id])=>id===r.targetId).map(([id])=>id);
    return {targetId:r.targetId,targetName:r.targetName,correctIds,correctCount:correctIds.length,answers:Object.keys(room.votes).length,counts,revealStep:room.revealStep};
  }
  if (r.type === 'person') return { counts:Object.fromEntries(playerPayloads().map(p=>[p.id,counts[p.id]||0])), winnerId:Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || null };
  const entries = Object.entries(room.answers).map(([id,a])=>({ id, ownerId:id, text:a.text, image:a.image, owner:room.players.get(id)?.name, votes:counts[id]||0 })).filter(a=>a.owner);
  return { entries, winnerId:Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || null };
}
function scoreRound() {
  const r=rounds[room.index],mul=r.multiplier||1;room.roundPoints={};
  const award=(id,points)=>{const player=room.players.get(id);if(!player||points<=0)return;player.score+=points;room.roundPoints[id]=(room.roundPoints[id]||0)+points;};
  const speed=answer=>speedBonus(answer.at-room._roundStart,r.seconds*1000);
  if(r.type==='quiz')for(const [id,answer] of Object.entries(room.answers))if(answer.value===r.answer)award(id,100*mul);
  if(['truth','music','emoji'].includes(r.type))for(const [id,answer] of Object.entries(room.answers))if(answer.value===r.answer)award(id,(150+speed(answer))*mul);
  if(r.type==='blurred')for(const [id,answer] of Object.entries(room.answers))if(answer.value===r.answer){const base=[0,150,100,50,25][answer.stage]||25;award(id,(base+speed(answer))*mul);}
  if(r.type==='who')for(const [id,target] of Object.entries(room.votes))if(target===r.targetId){const stage=room.answerMeta[id]?.stage||room.revealStep;const base=stage===1?150:stage===2?100:50;award(id,base+speed(room.answerMeta[id]||{at:Date.now()}));}
  if(r.type==='quote')for(const [id,target] of Object.entries(room.votes))if(target===r.targetId)award(id,150+speed(room.answerMeta[id]||{at:Date.now()}));
  if(r.type==='moreless'){
    const entries=Object.entries(room.answers).map(([id,answer])=>({id,distance:Math.abs(answer.value-r.answer)})).sort((a,b)=>a.distance-b.distance);
    const values=[150,100,50];let rank=0;
    while(rank<entries.length&&rank<values.length){let end=rank+1;while(end<entries.length&&entries[end].distance===entries[rank].distance)end++;const points=values.slice(rank,Math.min(end,values.length)).reduce((sum,value)=>sum+value,0)/(end-rank);for(let i=rank;i<end;i++)award(entries[i].id,Math.floor(points));rank=end;}
  }
  if(r.type==='person'){const counts={};Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1);const max=Math.max(0,...Object.values(counts));if(max)for(const [id,target] of Object.entries(room.votes))if(counts[target]===max)award(id,100*mul);}
  if(r.type==='drawing'){
    const counts={};Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1);const max=Math.max(0,...Object.values(counts));const winners=new Set(Object.entries(counts).filter(([,count])=>count===max&&max>0).map(([id])=>id));
    for(const id of winners)award(id,200*mul);for(const [voter,target] of Object.entries(room.votes))if(winners.has(target))award(voter,100*mul);
  }
  if(r.type==='open')for(const target of Object.values(room.votes))if(room.players.has(target))award(target,50*mul);
}
function finishRound() { if (room.phase === 'results' || room.phase === 'podium') return; clearTimeout(timer);clearInterval(revealTimer);room.endsAt=null; room.previousRanks=Object.fromEntries(rankPlayers().map((p,i)=>[p.id,i])); scoreRound(); room.phase = 'results'; room.message = 'Rodada encerrada!'; emitState(); }
function startTimer(seconds, callback) { clearTimeout(timer); room._roundStart=Date.now(); room.endsAt=Date.now()+seconds*1000; timer=setTimeout(callback,seconds*1000); }
function expireCurrentPhase() { if(room.phase==='voting') finishRound(); else if(['open','drawing'].includes(rounds[room.index]?.type)) beginVote(); else finishRound(); }
function startRound(index) {
  if (index >= rounds.length) { room.phase='podium'; room.podiumStep=0; room.endsAt=null; emitState(); return; }
  clearInterval(revealTimer);room.index=index; room.answers={}; room.votes={};room.answerMeta={};room.roundPoints={};room.revealStep=1; const r=rounds[index]; room.phase=['person','who','quote'].includes(r.type)?'voting':'question'; room.message='';
  startTimer(r.seconds, () => { if (r.type==='open' || r.type==='drawing') beginVote(); else finishRound(); }); emitState();
  if(r.type==='who'||r.type==='blurred'){const max=r.type==='who'?3:4,delay=r.type==='who'?8000:6000;revealTimer=setInterval(()=>{if(room.phase==='paused'&&room.index===index)return;const validPhase=r.type==='who'?room.phase==='voting':room.phase==='question';if(!validPhase||room.index!==index){clearInterval(revealTimer);return;}if(room.revealStep<max){room.revealStep++;emitState();}else clearInterval(revealTimer);},delay);}
}
function beginVote() { clearTimeout(timer); room.phase='voting'; room.endsAt=Date.now()+25000; room.message='Agora vote na sua resposta favorita.'; timer=setTimeout(finishRound,25000); emitState(); }
function safeName(s) { return String(s||'').trim().replace(/[<>]/g,'').slice(0,24); }
function validPhoto(photo) { if(photo==null||photo==='')return true;if(typeof photo!=='string'||!photo.startsWith('data:image/jpeg;base64,')||photo.length>420000)return false;try{return Buffer.from(photo.slice(photo.indexOf(',')+1),'base64').length<=300*1024;}catch{return false;} }
function bindHost(socket, token) { if(!room.hostToken || token!==room.hostToken)return false;room.host=socket.id;socket.join('host');return true; }
function authorizeHost(socket, token) { return bindHost(socket,token) || socket.id===room.host; }
function removePlayer(id) {
  const player=room.players.get(id);if(!player)return;
  clearTimeout(player.disconnectTimer);room.players.delete(id);delete room.answers[id];delete room.votes[id];
  for(const [voter,target] of Object.entries(room.votes))if(target===id)delete room.votes[voter];
  emitState();
}
io.on('connection', socket => {
  socket.emit('state', publicState(socket.id));
  socket.on('create-room', () => { shuffleGameRounds();room.host=socket.id; room.hostToken=crypto.randomUUID(); socket.join('host'); socket.emit('host-joined',{token:room.hostToken}); emitState(); });
  socket.on('host-rejoin', token=>{if(bindHost(socket,token))emitState();else socket.emit('host-session-invalid');});
  socket.on('join', ({ name, avatar, photo, resumeId, code }={}) => {
    if(String(code||'').toUpperCase()!==room.code) return socket.emit('error-message','Esse código de sala não confere.');
    name=safeName(name); if(!name) return socket.emit('error-message','Digite um nome para entrar.');
    if(!validPhoto(photo)) return socket.emit('error-message','Essa foto ficou grande demais. Escolha outra foto e tente novamente.');
    let p=resumeId && room.players.get(resumeId);
    if (!p) { const duplicate=[...room.players.values()].find(x=>x.name.toLowerCase()===name.toLowerCase()); if(duplicate) p=duplicate; }
    if (!p) { const id=crypto.randomUUID(); p={id,name,avatar:avatar||'🎉',photo:photo||null,score:0,paid:false,socketId:socket.id}; room.players.set(id,p); } else { p.name=name; p.avatar=avatar||p.avatar; p.photo=photo||p.photo||null; p.socketId=socket.id; }
    socket.join('players'); socket.emit('joined',{id:p.id}); emitState();
  });
  socket.on('rejoin', id => { const p=room.players.get(id); if(p){clearTimeout(p.disconnectTimer);p.socketId=socket.id;socket.join('players');socket.emit('joined',{id:p.id});emitState();} });
  socket.on('paid', ({id,paid,token})=>{ if(authorizeHost(socket,token) && room.players.has(id)){room.players.get(id).paid=!!paid;emitState();} });
  socket.on('shuffle-composition',token=>{if(authorizeHost(socket,token)&&room.phase==='lobby'){shuffleGameRounds();emitState();}});
  socket.on('clear-history',token=>{if(authorizeHost(socket,token)&&room.phase==='lobby'){clearHistory();emitState();}});
  socket.on('start-game',token=>{
    if(socket.id===room.host)token=room.hostToken;
    // The host token survives Socket.IO reconnects, while socket.id does not.
    // Accept the saved token and bind the new socket before starting.
    if(!room.hostToken || token!==room.hostToken) return socket.emit('error-message','Não consegui validar o anfitrião. Recarregue a página para reconectar.');
    room.host=socket.id;
    if(room.phase!=='lobby') return socket.emit('error-message','A partida já foi iniciada.');
    if(!room.players.size) return socket.emit('error-message','Aguarde pelo menos uma pessoa entrar na sala antes de começar.');
    try{const game=buildGameRounds([...room.players.values()],room.plannedTypes);rounds.splice(0,rounds.length,...game.rounds);room.plannedTypes=game.composition;}
    catch(error){return socket.emit('error-message',error.message||'Não consegui preparar as rodadas.');}
    startRound(0);
  });
  socket.on('next-clue',token=>{if(authorizeHost(socket,token)&&room.phase==='voting'&&rounds[room.index]?.type==='who'&&room.revealStep<3){room.revealStep++;emitState();}});
  socket.on('next-round',token=>{if(authorizeHost(socket,token)&&room.phase==='results') startRound(room.index+1);});
  socket.on('reveal-podium',token=>{if(authorizeHost(socket,token)&&room.phase==='podium'&&room.podiumStep<3){room.podiumStep++;emitState();}});
  socket.on('pause',token=>{if(!authorizeHost(socket,token))return;if(room.phase==='paused'){room.phase=room._resumePhase||'question';room.endsAt=Date.now()+(room._remaining||1000);timer=setTimeout(expireCurrentPhase,room._remaining||1000);}else if(room.phase==='question'||room.phase==='voting'){room._resumePhase=room.phase;room._remaining=Math.max(0,room.endsAt-Date.now());clearTimeout(timer);room.phase='paused';room.endsAt=null;}emitState();});
  socket.on('restart',token=>{if(authorizeHost(socket,token)){clearTimeout(timer);shuffleGameRounds();for(const p of room.players.values())p.score=0;room.previousRanks={};room.index=-1;room.phase='lobby';room.endsAt=null;room.podiumStep=0;room.answers={};room.votes={};room.message='Partida reiniciada.';emitState();}});
  socket.on('answer',({value,text,image}={})=>{
    const p=[...room.players.values()].find(player=>player.socketId===socket.id);if(!p||room.phase!=='question'||room.answers[p.id])return;
    const r=rounds[room.index];
    if(['quiz','truth','music','emoji','blurred'].includes(r.type)&&(!Number.isInteger(value)||value<0||value>=r.options.length))return;
    if(r.type==='moreless'&&(!Number.isFinite(value)||Math.abs(value)>1e9))return;
    if(r.type==='open'&&(!String(text||'').trim()||String(text).length>80))return;
    if(r.type==='drawing'&&!String(image||'').startsWith('data:image/'))return;
    room.answers[p.id]={value,text:String(text||'').trim().slice(0,80),image,at:Date.now(),stage:room.revealStep};
    if(Object.keys(room.answers).length>=room.players.size){if(r.type==='open'||r.type==='drawing')beginVote();else finishRound();}else emitState();
  });
  socket.on('vote',target=>{
    const p=[...room.players.values()].find(player=>player.socketId===socket.id);if(!p||room.phase!=='voting'||room.votes[p.id])return;
    const r=rounds[room.index],playerVote=['person','who','quote'].includes(r.type);
    if(playerVote&&(!room.players.has(target)||(r.type==='who'&&target===p.id)))return;
    if((r.type==='open'||r.type==='drawing')&&(target===p.id||!room.answers[target]))return;
    if(!playerVote&&r.type!=='open'&&r.type!=='drawing')return;
    room.votes[p.id]=target;room.answerMeta[p.id]={at:Date.now(),stage:room.revealStep};socket.emit('vote-accepted',{target});
    if(Object.keys(room.votes).length>=room.players.size)finishRound();else emitState();
  });
  socket.on('disconnect',()=>{ if(room.host===socket.id){room.host=null;io.emit('host-offline');}const p=[...room.players.values()].find(x=>x.socketId===socket.id);if(p){p.disconnectTimer=setTimeout(()=>{if(room.players.get(p.id)?.socketId===socket.id)removePlayer(p.id);},8000);} });
});
// Só anuncia endereços IPv4 privados que um celular da rede local pode alcançar.
function privateIPv4(address){const parts=String(address||'').split('.').map(Number);if(parts.length!==4||parts.some(x=>!Number.isInteger(x)||x<0||x>255))return false;return parts[0]===10||(parts[0]===192&&parts[1]===168)||(parts[0]===172&&parts[1]>=16&&parts[1]<=31);}
// Ignora adaptadores de VPN/virtualização e prefere a interface Wi-Fi.
function getLocalAddress(interfaces=os.networkInterfaces()){
  const ignored=/vpn|radmin|hamachi|tailscale|teredo|wireguard|zerotier|tunnel|\btun\b|\btap\b|virtual|vEthernet|hyper-v|wsl|loopback/i;
  const wifi=/wi[- ]?fi|wireless|wlan/i;
  const candidates=[];
  for(const [name,addresses] of Object.entries(interfaces)){
    if(ignored.test(name))continue;
    for(const item of addresses||[])if(item.family==='IPv4'&&!item.internal&&privateIPv4(item.address))candidates.push({address:item.address,wifi:wifi.test(name)});
  }
  return candidates.sort((a,b)=>Number(b.wifi)-Number(a.wifi))[0]?.address||'localhost';
}
const port=3000;
if(require.main===module)server.listen(port,'0.0.0.0',()=>{console.log(`Anfitrião: http://localhost:${port}`);console.log(`Celulares (mesma rede Wi-Fi): http://${getLocalAddress()}:${port}`);});
module.exports={app,server,io,room,rounds,getLocalAddress,speedBonus};
