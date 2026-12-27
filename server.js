const express = require('express');
const http = require('http');
const crypto = require('crypto');
const os = require('os');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const { rounds, buildGameRounds, suggestions } = require('./data/rounds');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 2e6 });
app.use(express.static('public'));
app.get('/api/info', (_req, res) => res.json({ suggestions, rounds: rounds.length }));
app.get('/api/qr', async (req, res) => { try { const host = ['localhost','127.0.0.1','::1'].includes(req.hostname) ? `${getLocalAddress()}:${server.address()?.port || port}` : req.get('host'); const link = `http://${host}/?room=${room.code}`; res.type('png').send(await QRCode.toBuffer(link, { width:280, margin:1, color:{dark:'#151313',light:'#ffffff'} })); } catch { res.sendStatus(500); } });

const room = { code: makeCode(), host: null, hostToken: null, players: new Map(), index: -1, phase: 'lobby', endsAt: null, answers: {}, votes: {}, previousRanks: {}, message: '' };
let timer = null;
function makeCode() { return [...crypto.randomBytes(4)].map(n=>String.fromCharCode(65+n%26)).join(''); }
function shuffleGameRounds() { rounds.splice(0,rounds.length,...buildGameRounds()); }
function rankPlayers() { return [...room.players.values()].sort((a,b) => b.score-a.score || a.name.localeCompare(b.name, 'pt-BR')); }
function publicRound() {
  if (room.index < 0 || room.index >= rounds.length) return null;
  const r = rounds[room.index];
  const out = { id:r.id, type:r.type, title:r.title, question:r.question, seconds:r.seconds, multiplier:r.multiplier || 1 };
  if (r.type === 'quiz') out.options = r.options;
  return out;
}
function publicState(forId) {
  const p = room.players.get(forId);
  const players = rankPlayers().map((x, i) => ({ id:x.id, name:x.name, avatar:x.avatar, photo:x.photo||null, paid:x.paid, score:x.score, rank:i+1, change: room.previousRanks[x.id] == null ? 0 : room.previousRanks[x.id]-i-1 }));
  const state = { code:room.code, host:room.host, phase:room.phase, roundIndex:room.index, roundCount:rounds.length, round:publicRound(), endsAt:room.endsAt, podiumStep:room.podiumStep||0, players, prize: [...room.players.values()].filter(x => x.paid).length*10, message:room.message, me:p ? { id:p.id, name:p.name, avatar:p.avatar, photo:p.photo||null, paid:p.paid, score:p.score, rank:players.find(x=>x.id===p.id)?.rank, submitted:!!room.answers[forId], voted:!!room.votes[forId] } : null };
  if (room.phase === 'results' || room.phase === 'podium') {
    state.results = resultData();
    if (rounds[room.index]?.type === 'quiz') state.correctAnswer = rounds[room.index].answer;
  }
  if (room.phase === 'lobby') state.suggestions = suggestions;
  if (room.phase === 'question' && ['open','drawing'].includes(rounds[room.index]?.type)) state.submittedIds=Object.keys(room.answers);
  if (room.phase === 'question' && rounds[room.index]?.type === 'drawing') state.liveDrawings=Object.values(room.answers).map(a=>({image:a.image}));
  if (room.phase === 'question' && rounds[room.index]?.type === 'open') state.liveAnswers=Object.values(room.answers).map(a=>({text:a.text}));
  if (room.phase === 'voting' && ['open','drawing'].includes(rounds[room.index]?.type)) {
    const counts={};Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1);
    state.votedIds=Object.keys(room.votes);
    state.entries = Object.entries(room.answers).filter(([id])=>id!==forId).map(([id,a])=>({id,text:a.text,image:a.image,votes:counts[id]||0}));
  }
  if (room.phase === 'voting' && rounds[room.index]?.type === 'person') state.votedIds = Object.keys(room.votes);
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
  if (r.type === 'person') return { counts:Object.fromEntries(playerPayloads().map(p=>[p.id,counts[p.id]||0])), winnerId:Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || null };
  const entries = Object.entries(room.answers).map(([id,a])=>({ id, ownerId:id, text:a.text, image:a.image, owner:room.players.get(id)?.name, votes:counts[id]||0 })).filter(a=>a.owner);
  return { entries, winnerId:Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] || null };
}
function scoreRound() {
  const r = rounds[room.index]; const mul = r.multiplier || 1;
  if (r.type === 'quiz') for (const [id,a] of Object.entries(room.answers)) if (a.value === r.answer) { const bonus = Math.min(50, Math.max(0, Math.floor((r.seconds*1000-(a.at-room._roundStart))/400))); const p=room.players.get(id); if(p) p.score += (100+bonus)*mul; }
  if (r.type === 'person') { const counts={}; Object.values(room.votes).forEach(id=>counts[id]=(counts[id]||0)+1); const max=Math.max(0,...Object.values(counts)); if(max) for(const [id,target] of Object.entries(room.votes)) if(counts[target]===max && room.players.has(id)) room.players.get(id).score += 100*mul; }
  if (r.type === 'open' || r.type === 'drawing') for (const [voter,target] of Object.entries(room.votes)) if(room.players.has(target)) room.players.get(target).score += 50*mul;
}
function finishRound() { if (room.phase === 'results' || room.phase === 'podium') return; clearTimeout(timer); room.endsAt=null; room.previousRanks=Object.fromEntries(rankPlayers().map((p,i)=>[p.id,i])); scoreRound(); room.phase = 'results'; room.message = 'Rodada encerrada!'; emitState(); }
function startTimer(seconds, callback) { clearTimeout(timer); room._roundStart=Date.now(); room.endsAt=Date.now()+seconds*1000; timer=setTimeout(callback,seconds*1000); }
function expireCurrentPhase() { if(room.phase==='voting') finishRound(); else if(['open','drawing'].includes(rounds[room.index]?.type)) beginVote(); else finishRound(); }
function startRound(index) {
  if (index >= rounds.length) { room.phase='podium'; room.podiumStep=0; room.endsAt=null; emitState(); return; }
  room.index=index; room.answers={}; room.votes={}; const r=rounds[index]; room.phase=r.type==='person'?'voting':'question'; room.message='';
  startTimer(r.seconds, () => { if (r.type==='open' || r.type==='drawing') beginVote(); else finishRound(); }); emitState();
}
function beginVote() { clearTimeout(timer); room.phase='voting'; room.endsAt=Date.now()+25000; room.message='Agora vote na sua resposta favorita.'; timer=setTimeout(finishRound,25000); emitState(); }
function safeName(s) { return String(s||'').trim().replace(/[<>]/g,'').slice(0,24); }
function validPhoto(photo) { if(photo==null||photo==='')return true;if(typeof photo!=='string'||!photo.startsWith('data:image/jpeg;base64,')||photo.length>420000)return false;try{return Buffer.from(photo.slice(photo.indexOf(',')+1),'base64').length<=300*1024;}catch{return false;} }
function bindHost(socket, token) { if(!room.hostToken || token!==room.hostToken)return false;room.host=socket.id;socket.join('host');return true; }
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
  socket.on('paid', ({id,paid,token})=>{ if(bindHost(socket,token) && room.players.has(id)){room.players.get(id).paid=!!paid;emitState();} });
  socket.on('start-game',token=>{
    // The host token survives Socket.IO reconnects, while socket.id does not.
    // Accept the saved token and bind the new socket before starting.
    if(!room.hostToken || token!==room.hostToken) return socket.emit('error-message','Não consegui validar o anfitrião. Recarregue a página para reconectar.');
    room.host=socket.id;
    if(room.phase!=='lobby') return socket.emit('error-message','A partida já foi iniciada.');
    if(!room.players.size) return socket.emit('error-message','Aguarde pelo menos uma pessoa entrar na sala antes de começar.');
    startRound(0);
  });
  socket.on('next-round',token=>{if(bindHost(socket,token)&&room.phase==='results') startRound(room.index+1);});
  socket.on('reveal-podium',token=>{if(bindHost(socket,token)&&room.phase==='podium'&&room.podiumStep<3){room.podiumStep++;emitState();}});
  socket.on('pause',token=>{if(!bindHost(socket,token))return;if(room.phase==='paused'){room.phase=room._resumePhase||'question';room.endsAt=Date.now()+(room._remaining||1000);timer=setTimeout(expireCurrentPhase,room._remaining||1000);}else if(room.phase==='question'||room.phase==='voting'){room._resumePhase=room.phase;room._remaining=Math.max(0,room.endsAt-Date.now());clearTimeout(timer);room.phase='paused';room.endsAt=null;}emitState();});
  socket.on('restart',token=>{if(bindHost(socket,token)){clearTimeout(timer);shuffleGameRounds();for(const p of room.players.values())p.score=0;room.previousRanks={};room.index=-1;room.phase='lobby';room.endsAt=null;room.podiumStep=0;room.answers={};room.votes={};room.message='Partida reiniciada.';emitState();}});
  socket.on('answer', ({value,text,image}={})=>{const p=[...room.players.values()].find(x=>x.socketId===socket.id);if(!p||room.phase!=='question'||room.answers[p.id])return;const r=rounds[room.index];if(r.type==='quiz'&&!Number.isInteger(value))return;if(r.type==='person'&&!room.players.has(value))return;if(r.type==='open'&&(!String(text||'').trim()||String(text).length>80))return;if(r.type==='drawing'&&!String(image||'').startsWith('data:image/'))return;room.answers[p.id]={value,text:String(text||'').trim().slice(0,80),image,at:Date.now()};if(Object.keys(room.answers).length===room.players.size){if(r.type==='open'||r.type==='drawing')beginVote();else finishRound();}else emitState();});
  socket.on('vote', target=>{const p=[...room.players.values()].find(x=>x.socketId===socket.id);if(!p||room.phase!=='voting'||room.votes[p.id])return;const r=rounds[room.index];if(target===p.id&&(r.type==='open'||r.type==='drawing'))return;if((r.type==='open'||r.type==='drawing')&&!room.answers[target])return;if(r.type==='person'&&!room.players.has(target))return;room.votes[p.id]=target;socket.emit('vote-accepted',{target});if(Object.keys(room.votes).length===room.players.size)finishRound();else emitState();});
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
module.exports={app,server,io,room,rounds,getLocalAddress};
