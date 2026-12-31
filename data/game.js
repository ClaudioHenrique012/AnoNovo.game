// Sorteia a composição de 20 rodadas e usa o histórico persistente de conteúdo.
const history=require('./history');
const bank=require('./rounds');
const family=require('./familia');
const moreOrLess=require('./mais-ou-menos');
const music=require('./musicas');
const emojis=require('./emoji');
const blurredPhotos=require('./fotos');

const newTypes=['quem-sou-eu','mais-ou-menos','verdade-mentira','complete-musica','emoji','foto-borrada','quem-disse'];
const typeLabels={quiz:'Pergunta geral',drawing:'Desenho','quem-sou-eu':'Quem sou eu?','mais-ou-menos':'Mais ou menos','verdade-mentira':'Verdade ou mentira','complete-musica':'Complete a música',emoji:'Emoji','foto-borrada':'Foto borrada','quem-disse':'Quem disse isso?'};
const quizPool=Object.values(bank.quizCategories).flat().map((item,index)=>({...item,id:history.idFor('quiz',item,index)}));
const drawingPool=bank.drawingPrompts.map((question,index)=>({id:history.idFor('drawing',question,index),question}));
const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const playerKey=name=>String(name||'').trim().toLocaleLowerCase('pt-BR');
function matching(items,players,field='nome'){const names=new Set(players.map(p=>playerKey(p.name)));return items.filter(item=>names.has(playerKey(item[field])));}
function eligibleTypes(players){
  let types=[...newTypes];
  if(players.length){
    if(!matching(family.pessoas,players).length)types=types.filter(type=>type!=='quem-sou-eu');
    if(players.length<2)types=types.filter(type=>type!=='quem-sou-eu');
  }
  return types;
}
function parseForced(value){return String(value||process.env.FORCAR_TIPOS||'').split(',').map(item=>item.trim()).filter(Boolean);}
function interleaveDrawings(otherTypes){
  const gaps=shuffle(Array.from({length:otherTypes.length+1},(_,index)=>index)).slice(0,4).sort((a,b)=>a-b);
  const ordered=[];let nextGap=0;
  for(let index=0;index<=otherTypes.length;index++){if(gaps[nextGap]===index){ordered.push('drawing');nextGap++;}if(index<otherTypes.length)ordered.push(otherTypes[index]);}
  return ordered;
}
function buildComposition(forced,players=[]){
  const candidates=eligibleTypes(players),requested=parseForced(forced);
  const selected=[...new Set(requested.filter(type=>candidates.includes(type)))].slice(0,6);
  for(const type of shuffle(candidates))if(selected.length<6&&!selected.includes(type))selected.push(type);
  const body=shuffle([...Array(9).fill('quiz'),...selected]);
  return [...interleaveDrawings(body),'quiz'];
}
function quizRound(item,index){
  const right=typeof item.answer==='number'?item.options[item.answer]:item.answer;
  const options=shuffle(item.options);
  return {id:item.id,type:'quiz',title:index===9?'Pergunta final':'Pergunta geral',question:item.question,options,answer:options.indexOf(right),seconds:20,multiplier:index===9?2:1};
}
function construct(type,players){
  if(type==='quem-sou-eu'){
    const item=history.pick(type,matching(family.pessoas,players))[0],target=players.find(p=>playerKey(p.name)===playerKey(item.nome));
    return {id:history.idFor(type,item),type:'who',title:'Quem sou eu?',question:'Descubra quem é usando as pistas.',targetId:target.id,targetName:target.name,clues:item.pistas,seconds:30};
  }
  if(type==='mais-ou-menos'){const item=history.pick(type,moreOrLess)[0];return {id:history.idFor(type,item),type:'moreless',title:'Mais ou menos',question:item.pergunta,answer:item.resposta,unit:item.unidade,seconds:30};}
  if(type==='verdade-mentira'){const candidates=matching(family.verdadeMentira,players,'pessoa'),item=history.pick(type,candidates.length?candidates:family.verdadeMentira)[0],person=players.find(p=>playerKey(p.name)===playerKey(item.pessoa))||shuffle(players)[0];return {id:history.idFor(type,item),type:'truth',title:'Verdade ou mentira',question:`Sobre ${person.name}: qual afirmação é mentira?`,options:item.afirmacoes,answer:item.falsa,seconds:30};}
  if(type==='complete-musica'){const item=history.pick(type,music)[0];return {id:history.idFor(type,item),type:'music',title:'Complete a música',question:item.trecho,options:item.opcoes,answer:item.certa,artist:item.artista,seconds:30};}
  if(type==='emoji'){const item=history.pick(type,emojis)[0];return {id:history.idFor(type,item),type:'emoji',title:'Emoji',question:item.emojis,options:item.opcoes,answer:item.certa,category:item.categoria,seconds:30};}
  if(type==='foto-borrada'){const item=history.pick(type,blurredPhotos)[0];return {id:history.idFor(type,item),type:'blurred',title:'Foto borrada',question:'O que aparece nesta imagem?',image:item.arquivo,options:item.opcoes,answer:item.certa,seconds:30};}
  if(type==='quem-disse'){const candidates=matching(family.frases,players,'pessoa'),item=history.pick(type,candidates.length?candidates:family.frases)[0],target=players.find(p=>playerKey(p.name)===playerKey(item.pessoa))||shuffle(players)[0];return {id:history.idFor(type,item),type:'quote',title:'Quem disse isso?',question:item.frase,targetId:target.id,targetName:target.name,seconds:30};}
  throw new Error(`Tipo de rodada desconhecido: ${type}`);
}
function buildGameRounds(players=[],plannedTypes=buildComposition()){
  const available=eligibleTypes(players),selected=[...new Set(plannedTypes.filter(type=>newTypes.includes(type)&&available.includes(type)))];
  for(const type of shuffle(available))if(selected.length<6&&!selected.includes(type))selected.push(type);
  if(selected.length<6)throw new Error('Não há seis tipos de rodada jogável disponíveis.');
  const types=buildComposition(selected,players);
  const quizItems=history.pick('quiz',quizPool,10),drawingItems=history.pick('drawing',drawingPool,4);
  let q=0,d=0;
  const rounds=types.map(type=>{
    if(type==='quiz')return quizRound(quizItems[q],q++);
    if(type==='drawing'){const item=drawingItems[d++];return {id:item.id,type,title:'Hora de desenhar',question:item.question,seconds:60};}
    return construct(type,players);
  });
  return {rounds,composition:types};
}
function remainingGeneral(){return history.remaining('quiz',quizPool);}
function clearHistory(){history.reset();}
module.exports={rounds:[],buildGameRounds,buildComposition,typeLabels,newTypes,quizPool,drawingPool,remainingGeneral,clearHistory};
