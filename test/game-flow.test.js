const { test } = require('node:test');
const assert = require('node:assert/strict');
const { io: connect } = require('socket.io-client');
const { server, rounds, getLocalAddress } = require('../server');

const wait = ms => new Promise(r => setTimeout(r, ms));
test('detecção de endereço prioriza Wi-Fi privado e ignora VPN',()=>{
  const fake={
    'Radmin VPN':[{family:'IPv4',address:'26.178.155.34',internal:false}],
    'Ethernet':[{family:'IPv4',address:'10.20.1.8',internal:false}],
    'Tailscale':[{family:'IPv4',address:'100.80.0.2',internal:false}],
    'Wi-Fi':[{family:'IPv4',address:'192.168.15.11',internal:false}]
  };
  assert.equal(getLocalAddress(fake),'192.168.15.11');
  assert.equal(getLocalAddress({'Hamachi VPN':[{family:'IPv4',address:'192.168.1.2',internal:false}],'Ethernet':[{family:'IPv4',address:'172.20.0.8',internal:false}]}),'172.20.0.8');
  assert.equal(getLocalAddress({'VPN':[{family:'IPv4',address:'26.0.0.1',internal:false}]}),'localhost');
});
function until(get, label) {
  return new Promise((resolve, reject) => {
    const start=Date.now();
    const timer=setInterval(()=>{const value=get();if(value){clearInterval(timer);resolve(value);}else if(Date.now()-start>3000){clearInterval(timer);reject(new Error(`Timeout esperando ${label}`));}},10);
  });
}
function client(url) {
  const s=connect(url,{transports:['websocket'],reconnection:false});
  const box={socket:s,state:null,voteAck:null};s.on('state',x=>box.state=x);s.on('vote-accepted',x=>box.voteAck=x?.target);return box;
}
function emitAndWait(box,event,args,condition,label){box.socket.emit(event,args);return until(()=>condition(box.state),label);}

test('quatro jogadores percorrem as 15 rodadas e chegam ao pódio', {timeout:30000}, async t => {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.close();});
  const url=`http://127.0.0.1:${server.address().port}`;
  const host=client(url), players=Array.from({length:4},()=>client(url));
  t.after(()=>{host.socket.disconnect();players.forEach(p=>p.socket.disconnect());});
  await Promise.all([host,...players].map(c=>until(()=>c.state,'conexão')));
  host.socket.emit('create-room');
  await until(()=>host.state?.host===host.socket.id,'anfitrião');
  for(let i=0;i<players.length;i++){
    players[i].socket.emit('join',{name:`Jogador ${i+1}`,avatar:'🎉',photo:i<2?'data:image/jpeg;base64,AA==':null,code:host.state.code});
    await until(()=>players[i].state?.me?.id,`jogador ${i+1}`);
  }
  const ids=players.map(p=>p.state.me.id);
  await until(()=>host.state?.players?.length===4,'grade da sala');
  assert.ok(host.state.players.find(p=>p.id===ids[0]).photo);
  assert.ok(host.state.players.find(p=>p.id===ids[1]).photo);
  assert.equal(host.state.players.find(p=>p.id===ids[2]).photo,null);
  assert.equal(host.state.players.find(p=>p.id===ids[3]).photo,null);
  host.socket.emit('paid',{id:ids[0],paid:true});
  await until(()=>host.state?.prize===10,'prêmio');
  host.socket.emit('start-game');
  await until(()=>host.state?.phase==='question','rodada 1');
  for(let n=0;n<rounds.length;n++){
    const r=rounds[n];
    if(r.type==='quiz'){
      await until(()=>players.every(p=>p.state?.roundIndex===n && p.state?.phase==='question'),`quiz ${n+1}`);
      players.forEach((p,i)=>p.socket.emit('answer',{value:i%2===0?r.answer:(r.answer+1)%4}));
      await until(()=>host.state?.roundIndex===n&&host.state?.phase==='results',`resultado quiz ${n+1}`);
      assert.equal(host.state.results.correctCount,2);
      assert.equal(host.state.results.wrongChoices[0].count,2);
    } else if(r.type==='person') {
      await until(()=>players.every(p=>p.state?.roundIndex===n&&p.state?.phase==='voting'),`votação ${n+1}`);
      if(n===3)players.forEach(p=>p.socket.emit('vote',ids[0]));
      else players.forEach((p,i)=>p.socket.emit('vote',ids[i===0?1:0]));
      await until(()=>host.state?.roundIndex===n&&host.state?.phase==='results',`resultado votação ${n+1}`);
      if(n===3){assert.equal(host.state.results.counts[ids[0]],4);assert.equal(host.state.results.winnerId,ids[0]);assert.equal(players[0].voteAck,ids[0]);assert.equal(players[0].state.me.voted,true);}
    } else {
      await until(()=>players.every(p=>p.state?.roundIndex===n&&p.state?.phase==='question'),`envios ${n+1}`);
      for(let i=0;i<players.length;i++){
        players[i].socket.emit('answer',r.type==='drawing'?{image:'data:image/png;base64,aGVsbG8='}:{text:`Resposta engraçada ${i+1}`});
        await until(()=>host.state?.roundIndex===n&&(i===players.length-1?host.state.phase==='voting':host.state.phase==='question'&&(r.type==='drawing'?host.state.liveDrawings?.length===i+1:host.state.liveAnswers?.length===i+1)),`envio ao vivo ${n+1}.${i+1}`);
      }
      await until(()=>players.every(p=>p.state?.roundIndex===n&&p.state?.phase==='voting'),`votação aberta ${n+1}`);
      for(let i=0;i<players.length;i++){const target=players[i].state.entries.find(e=>e.id!==ids[i]);players[i].socket.emit('vote',target.id);await until(()=>i===players.length-1?host.state?.phase==='results':host.state?.votedIds?.length===i+1,`votos ao vivo ${n+1}.${i+1}`);}
      await until(()=>host.state?.roundIndex===n&&host.state?.phase==='results',`resultado aberto ${n+1}`);
    }
    assert.equal(host.state.roundIndex,n);
    if(n<rounds.length-1){host.socket.emit('next-round');await until(()=>host.state?.roundIndex===n+1,`rodada ${n+2}`);}
  }
  host.socket.emit('next-round');
  await until(()=>host.state?.phase==='podium','pódio final');
  assert.equal(host.state.podiumStep,0);
  for(let step=1;step<=3;step++){host.socket.emit('reveal-podium');await until(()=>host.state?.podiumStep===step,`revelação ${step}`);}
  assert.equal(host.state.players.length,4);
  assert.equal(host.state.players[0].rank,1);
  const finalScores=Object.fromEntries(host.state.players.map(p=>[p.name,p.score]));
  assert.ok(finalScores['Jogador 1']>=1400&&finalScores['Jogador 1']<=1450);
  assert.equal(finalScores['Jogador 2'],900);
  assert.ok(finalScores['Jogador 3']>=1400&&finalScores['Jogador 3']<=1450);
  assert.equal(finalScores['Jogador 4'],700);
  assert.deepEqual(new Set(host.state.players.slice(0,2).map(p=>p.name)),new Set(['Jogador 1','Jogador 3']));
  assert.deepEqual(host.state.players.slice(2).map(p=>p.name),['Jogador 2','Jogador 4']);
  assert.equal(host.state.prize,10);
  players[0].socket.disconnect();
  const reconnect=client(url);t.after(()=>reconnect.socket.disconnect());
  await until(()=>reconnect.state,'socket de reconexão');
  reconnect.socket.emit('rejoin',ids[0]);
  await until(()=>reconnect.state?.me?.id===ids[0],'recuperar jogador');
  assert.equal(reconnect.state.me.name,'Jogador 1');
  assert.equal(reconnect.state.me.score,finalScores['Jogador 1']);
  assert.ok(reconnect.state.me.photo);
});
