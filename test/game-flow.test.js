const { test } = require('node:test');
const assert = require('node:assert/strict');
const { io: connect } = require('socket.io-client');
const { server, rounds, getLocalAddress, speedBonus } = require('../server');
const history = require('../data/history');
const { buildComposition, buildGameRounds, newTypes } = require('../data/game');

test('detecção de endereço prioriza Wi-Fi privado e ignora VPN',()=>{
  const fake={
    'Radmin VPN':[{family:'IPv4',address:'26.178.155.34',internal:false}],
    Ethernet:[{family:'IPv4',address:'10.20.1.8',internal:false}],
    Tailscale:[{family:'IPv4',address:'100.80.0.2',internal:false}],
    'Wi-Fi':[{family:'IPv4',address:'192.168.15.11',internal:false}]
  };
  assert.equal(getLocalAddress(fake),'192.168.15.11');
  assert.equal(getLocalAddress({'Hamachi VPN':[{family:'IPv4',address:'192.168.1.2',internal:false}],Ethernet:[{family:'IPv4',address:'172.20.0.8',internal:false}]}),'172.20.0.8');
  assert.equal(getLocalAddress({VPN:[{family:'IPv4',address:'26.0.0.1',internal:false}]}),'localhost');
});
test('bônus de velocidade cai linearmente durante o tempo da rodada',()=>{
  assert.equal(speedBonus(0,30000),50);
  assert.equal(speedBonus(15000,30000),25);
  assert.equal(speedBonus(30000,30000),0);
  assert.equal(speedBonus(40000,30000),0);
});
test('composição tem 20 posições e não repete conteúdo enquanto há itens novos',t=>{
  const players=['Henrique','Paola','Tainan','Pamela','Nega','Renato'].map((name,index)=>({id:`p${index}`,name}));
  for(const type of newTypes)assert.ok(buildComposition(type,players).includes(type));
  history.reset();t.after(()=>history.reset());
  const first=buildGameRounds(players,buildComposition(undefined,players)).rounds;
  const second=buildGameRounds(players,buildComposition(undefined,players)).rounds;
  assert.equal(first.length,20);assert.equal(second.length,20);
  assert.equal(new Set(first.filter(round=>round.type==='quiz').map(round=>round.id)).size,10);
  assert.equal(new Set(second.filter(round=>round.type==='quiz').map(round=>round.id)).size,10);
  assert.equal(new Set([...first,...second].filter(round=>round.type==='quiz').map(round=>round.id)).size,20);
  assert.equal(new Set([...first,...second].filter(round=>round.type==='drawing').map(round=>round.id)).size,5);
  const byType=items=>new Map(items.filter(round=>!['quiz','drawing'].includes(round.type)).map(round=>[round.type,round.id]));
  const one=byType(first),two=byType(second);
  for(const [type,id] of one)if(two.has(type))assert.notEqual(two.get(type),id,`${type} repetiu conteúdo com itens novos disponíveis`);
});
test('cada tipo jogável pode ser forçado e gera uma rodada válida',t=>{
  const players=['Henrique','Paola','Tainan','Pamela','Nega','Renato'].map((name,index)=>({id:`force-${index}`,name}));
  const internal={ 'quem-sou-eu':'who','mais-ou-menos':'moreless','verdade-mentira':'truth','complete-musica':'music',emoji:'emoji','foto-borrada':'blurred','quem-disse':'quote' };
  history.reset();t.after(()=>history.reset());
  for(const forced of newTypes){const game=buildGameRounds(players,buildComposition(forced,players));assert.equal(game.rounds.length,20);assert.ok(game.rounds.some(round=>round.type===internal[forced]),forced);}
});

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function until(get,label,timeout=5000){
  return new Promise((resolve,reject)=>{const started=Date.now(),interval=setInterval(()=>{const value=get();if(value){clearInterval(interval);resolve(value);}else if(Date.now()-started>timeout){clearInterval(interval);reject(new Error(`Timeout esperando ${label}`));}},10);});
}
function client(url){const socket=connect(url,{transports:['websocket'],reconnection:false});const box={socket,state:null,token:null};socket.on('state',value=>box.state=value);socket.on('host-joined',value=>box.token=value.token);return box;}
function playerScoresFrom(roundPoints,sums){for(const [id,points] of Object.entries(roundPoints||{}))sums[id]=(sums[id]||0)+points;}

test('seis jogadores completam as 20 rodadas, pontuam por tipo, reconectam e chegam ao pódio',{timeout:60000},async t=>{
  history.reset();t.after(()=>history.reset());
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
  const url=`http://127.0.0.1:${server.address().port}`;
  const host=client(url),names=['Henrique','Paola','Tainan','Pamela','Nega','Renato'];
  const players=names.map(()=>client(url));
  t.after(()=>{host.socket.disconnect();players.forEach(player=>player.socket.disconnect());});
  await Promise.all([host,...players].map(box=>until(()=>box.state,'conexão')));
  host.socket.emit('create-room');
  await until(()=>host.token&&host.state?.host===host.socket.id,'anfitrião');
  for(let i=0;i<players.length;i++){
    players[i].socket.emit('join',{name:names[i],avatar:'🎉',code:host.state.code});
    await until(()=>players[i].state?.me?.id,`jogador ${names[i]}`);
  }
  const ids=players.map(player=>player.state.me.id);
  await until(()=>host.state?.players?.length===6,'sala com seis jogadores');
  host.socket.emit('start-game',host.token);
  await until(()=>host.state?.phase==='question'&&host.state.roundCount===20,'início da partida');

  assert.equal(rounds.length,20);
  assert.equal(rounds.filter(round=>round.type==='quiz').length,10);
  assert.equal(rounds.filter(round=>round.type==='drawing').length,4);
  const playable=rounds.filter(round=>!['quiz','drawing'].includes(round.type));
  assert.equal(playable.length,6);
  assert.equal(new Set(playable.map(round=>round.type)).size,6);
  assert.equal(rounds.at(-1).type,'quiz');
  assert.equal(rounds.at(-1).multiplier,2);
  assert.ok(rounds.every((round,index)=>!(round.type==='drawing'&&rounds[index-1]?.type==='drawing')));
  assert.equal(new Set(rounds.filter(round=>round.type==='quiz').map(round=>round.id)).size,10);

  let reconnected=false;const expectedScores={};
  for(let index=0;index<rounds.length;index++){
    const round=rounds[index];
    if(round.type==='drawing'){
      await until(()=>players.every(player=>player.state?.roundIndex===index&&player.state?.phase==='question'),`desenho ${index+1}`);
      for(let i=0;i<players.length;i++){
        players[i].socket.emit('answer',{image:'data:image/png;base64,aGVsbG8='});
        if(i===players.length-1)await until(()=>host.state?.roundIndex===index&&host.state?.phase==='voting',`votação do desenho ${index+1}`);
      }
      players.forEach((player,i)=>player.socket.emit('vote',ids[(i+1)%ids.length]));
      await until(()=>host.state?.roundIndex===index&&host.state?.phase==='results',`resultado do desenho ${index+1}`);
      assert.equal(Object.values(host.state.pointsByPlayer).reduce((sum,value)=>sum+value,0),1800);
    } else if(round.type==='who'||round.type==='quote'){
      await until(()=>players.every(player=>player.state?.roundIndex===index&&player.state?.phase==='voting'),`votação ${round.type} ${index+1}`);
      for(let i=0;i<players.length;i++){
        const target=round.type==='who'?round.targetId:round.targetId;
        players[i].socket.emit('vote',ids[i]===target?ids[(i+1)%ids.length]:target);
        if(i===0&&!reconnected){
          await wait(30);players[i].socket.disconnect();const replacement=client(url);players[i]=replacement;await until(()=>replacement.state,'reconexão');replacement.socket.emit('rejoin',ids[i]);await until(()=>replacement.state?.me?.id===ids[i]&&replacement.state.me.voted,'resposta mantida após reconexão');reconnected=true;
        }
      }
      await until(()=>host.state?.roundIndex===index&&host.state?.phase==='results',`resultado ${round.type} ${index+1}`);
      assert.equal(host.state.results.correctCount,5);
      for(const id of host.state.results.correctIds)assert.ok(host.state.pointsByPlayer[id]>=150);
    } else {
      await until(()=>players.every(player=>player.state?.roundIndex===index&&player.state?.phase==='question'),`pergunta ${index+1}`);
      for(let i=0;i<players.length;i++){
        let answer;
        if(round.type==='moreless')answer={value:round.answer+i};
        else answer={value:round.answer};
        players[i].socket.emit('answer',answer);
        if(i===0&&!reconnected&&round.type!=='quiz'){
          await wait(30);players[i].socket.disconnect();const replacement=client(url);players[i]=replacement;await until(()=>replacement.state,'reconexão');replacement.socket.emit('rejoin',ids[i]);await until(()=>replacement.state?.me?.id===ids[i]&&replacement.state.me.submitted,'resposta mantida após reconexão');reconnected=true;
        }
      }
      await until(()=>host.state?.roundIndex===index&&host.state?.phase==='results',`resultado ${round.type} ${index+1}`);
      if(round.type==='quiz')assert.equal(Object.values(host.state.pointsByPlayer).reduce((sum,value)=>sum+value,0),600*(round.multiplier||1));
      if(['truth','music','emoji','blurred'].includes(round.type))assert.ok(Object.values(host.state.pointsByPlayer).every(points=>points>=150&&points<=200));
      if(round.type==='moreless'){assert.equal(host.state.pointsByPlayer[ids[0]],150);assert.equal(host.state.pointsByPlayer[ids[1]],100);assert.equal(host.state.pointsByPlayer[ids[2]],50);}
    }
    playerScoresFrom(host.state.pointsByPlayer,expectedScores);
    if(index<rounds.length-1){host.socket.emit('next-round',host.token);await until(()=>host.state?.roundIndex===index+1,`próxima rodada ${index+2}`);}
  }
  host.socket.emit('next-round',host.token);
  await until(()=>host.state?.phase==='podium','pódio');
  assert.equal(host.state.roundIndex,19);
  assert.ok(players.every(player=>expectedScores[player.state.me.id]>=0));
  for(let step=1;step<=3;step++){host.socket.emit('reveal-podium',host.token);await until(()=>host.state?.podiumStep===step,`revelação ${step}`);}
  assert.deepEqual(host.state.players.map(player=>player.rank),[1,2,3,4,5,6]);
  for(const player of host.state.players)assert.equal(player.score,expectedScores[player.id]||0);
  assert.equal(host.state.players.length,6);
});
