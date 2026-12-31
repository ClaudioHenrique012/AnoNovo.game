// Histórico persistente anti-repetição dos conteúdos sorteados em partidas anteriores.
const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const file=path.join(__dirname,'historico-perguntas.json');
let history=load();

function load(){try{const value=JSON.parse(fs.readFileSync(file,'utf8'));return value&&typeof value==='object'?value:{};}catch{return {};}}
function save(){const temp=`${file}.tmp`;fs.writeFileSync(temp,JSON.stringify(history,null,2)+'\n','utf8');fs.renameSync(temp,file);}
function idFor(type,item,index){
  if(item?.id)return String(item.id);
  const source=typeof item==='string'?item:JSON.stringify(item);
  return crypto.createHash('sha256').update(`${type}:${source}`).digest('hex').slice(0,20);
}
function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function remaining(type,items){const used=new Set(history[type]||[]);return items.filter((item,i)=>!used.has(idFor(type,item,i))).length;}
function pick(type,items,count=1){
  if(!Array.isArray(items)||items.length<count)throw new Error(`Banco insuficiente para ${type}.`);
  const all=items.map((item,index)=>({item,index,id:idFor(type,item,index)}));
  const used=new Set(history[type]||[]),available=shuffle(all.filter(entry=>!used.has(entry.id)));
  const chosen=available.slice(0,count);
  if(chosen.length<count){
    history[type]=[];
    const chosenIds=new Set(chosen.map(entry=>entry.id));
    const refill=shuffle(all.filter(entry=>!chosenIds.has(entry.id))).slice(0,count-chosen.length);
    chosen.push(...refill);
    history[type]=chosen.map(entry=>entry.id);
  }else history[type]=[...(history[type]||[]),...chosen.map(entry=>entry.id)];
  save();return chosen.map(entry=>entry.item);
}
function reset(){history={};save();}
function snapshot(){return JSON.parse(JSON.stringify(history));}
module.exports={pick,remaining,reset,snapshot,idFor};
