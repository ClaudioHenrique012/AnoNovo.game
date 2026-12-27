// Banco editável de perguntas. Acrescente itens às categorias abaixo.
const quizEasy = [
  { question: 'Qual é o maior país do mundo em território?', options: ['Rússia', 'Canadá', 'China', 'Estados Unidos'], answer: 'Rússia' },
  { question: 'Quantos minutos tem 2 horas e meia?', options: ['120', '140', '150', '160'], answer: '150' },
  { question: 'Qual animal é conhecido como o melhor amigo do homem?', options: ['Gato', 'Cachorro', 'Cavalo', 'Papagaio'], answer: 'Cachorro' },
  { question: 'Qual é a cor da mistura de azul com amarelo?', options: ['Roxo', 'Verde', 'Laranja', 'Marrom'], answer: 'Verde' },
  { question: 'Em que continente fica o Egito?', options: ['Ásia', 'Europa', 'África', 'Oceania'], answer: 'África' },
  { question: 'Quantos jogadores de um time de futebol entram em campo?', options: ['9', '10', '11', '12'], answer: '11' },
  { question: 'Qual é o planeta mais próximo do Sol?', options: ['Vênus', 'Marte', 'Mercúrio', 'Terra'], answer: 'Mercúrio' },
  { question: 'Qual gás as plantas absorvem do ar?', options: ['Oxigênio', 'Nitrogênio', 'Gás carbônico', 'Hélio'], answer: 'Gás carbônico' }
];

const quizMedium = [
  { question: 'Qual é a capital do Canadá?', options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], answer: 'Ottawa' },
  { question: 'Em que ano o homem pisou na Lua pela primeira vez?', options: ['1965', '1969', '1972', '1975'], answer: '1969' },
  { question: 'Qual é o rio mais longo do mundo?', options: ['Amazonas', 'Nilo', 'Yangtzé', 'Mississipi'], answer: 'Nilo' },
  { question: 'Quem pintou a Mona Lisa?', options: ['Van Gogh', 'Picasso', 'Leonardo da Vinci', 'Michelangelo'], answer: 'Leonardo da Vinci' },
  { question: 'Qual é o símbolo químico do ouro?', options: ['Ag', 'Fe', 'Au', 'Pb'], answer: 'Au' },
  { question: 'Quantos ossos tem o corpo humano adulto, aproximadamente?', options: ['106', '206', '306', '406'], answer: '206' },
  { question: 'Qual país tem a maior população do mundo hoje?', options: ['China', 'Índia', 'Estados Unidos', 'Indonésia'], answer: 'Índia' },
  { question: 'Em que cidade fica a Torre Eiffel?', options: ['Londres', 'Roma', 'Paris', 'Madri'], answer: 'Paris' }
];

const quizBrazil = [
  { question: 'Qual é o estado brasileiro mais populoso?', options: ['Minas Gerais', 'Rio de Janeiro', 'São Paulo', 'Bahia'], answer: 'São Paulo' },
  { question: 'Em que ano o Brasil foi campeão da Copa do Mundo pela última vez?', options: ['1998', '2002', '2006', '2014'], answer: '2002' },
  { question: 'Qual é a maior floresta tropical do mundo?', options: ['Congo', 'Amazônia', 'Bornéu', 'Daintree'], answer: 'Amazônia' },
  { question: 'Qual cidade brasileira é conhecida como Cidade Maravilhosa?', options: ['Salvador', 'Rio de Janeiro', 'Recife', 'Fortaleza'], answer: 'Rio de Janeiro' },
  { question: 'Quem foi o primeiro presidente do Brasil?', options: ['Getúlio Vargas', 'Deodoro da Fonseca', 'Juscelino Kubitschek', 'Prudente de Morais'], answer: 'Deodoro da Fonseca' },
  { question: 'Qual é o prato típico brasileiro feito com feijão preto e carnes?', options: ['Moqueca', 'Feijoada', 'Baião de dois', 'Vatapá'], answer: 'Feijoada' }
];

const quizNewYear = [
  { question: 'Quantas uvas a tradição manda comer na virada?', options: ['7', '10', '12', '15'], answer: '12' },
  { question: 'Qual cor de roupa dizem que traz paz no Ano Novo?', options: ['Vermelho', 'Branco', 'Verde', 'Rosa'], answer: 'Branco' },
  { question: 'Em qual cidade acontece a famosa queima de fogos de Copacabana?', options: ['São Paulo', 'Salvador', 'Rio de Janeiro', 'Recife'], answer: 'Rio de Janeiro' },
  { question: 'O que as pessoas costumam pular na praia na virada para dar sorte?', options: ['7 ondas', '3 poças', '12 pedras', '5 conchas'], answer: '7 ondas' },
  { question: 'Qual é o dia da semana do primeiro dia de 2027?', options: ['Sexta-feira', 'Sábado', 'Domingo', 'Segunda-feira'], answer: 'Sexta-feira' }
];

const quizHard = [
  { question: 'Qual é a capital da Mongólia?', options: ['Ulan Bator', 'Astana', 'Bisqueque', 'Katmandu'], answer: 'Ulan Bator' },
  { question: 'Qual elemento químico tem o símbolo W?', options: ['Tungstênio', 'Titânio', 'Zinco', 'Enxofre'], answer: 'Tungstênio' },
  { question: 'Em que ano caiu o Muro de Berlim?', options: ['1985', '1987', '1989', '1991'], answer: '1989' },
  { question: 'Qual é o menor país do mundo?', options: ['Mônaco', 'Malta', 'Vaticano', 'Liechtenstein'], answer: 'Vaticano' },
  { question: 'Quem escreveu Dom Casmurro?', options: ['José de Alencar', 'Machado de Assis', 'Graciliano Ramos', 'Jorge Amado'], answer: 'Machado de Assis' },
  { question: 'Qual é a velocidade da luz no vácuo, aproximadamente?', options: ['150 mil km/s', '300 mil km/s', '450 mil km/s', '600 mil km/s'], answer: '300 mil km/s' }
];

const familyVotes = [
  'Quem é o mais dramático da família?',
  'Quem conta a mesma história toda vez que a família se reúne?',
  'Quem é o primeiro a pedir sobremesa?',
  'Quem dança pior nas festas?',
  'Quem é o mais esquecido?',
  'Quem sempre ganha nas discussões, mesmo estando errado?',
  'Quem é o mais grudado no celular?',
  'Quem faria o melhor churrasco da família?',
  'Quem é o mais mão de vaca?',
  'Quem chora vendo filme?',
  'Quem é o mais competitivo em qualquer jogo?',
  'Quem sempre atrasa o almoço de domingo?',
  'Quem é o melhor contador de piada ruim?',
  'Quem dorme em qualquer lugar?',
  'Quem é o mais vaidoso?',
  'Quem seria o primeiro a sobreviver num apocalipse zumbi?',
  'Quem é o mais teimoso?',
  'Quem sempre pede pra tirar foto de tudo?',
  'Quem é o mais provável de virar famoso na internet?',
  'Quem come o que sobrou da ceia no dia seguinte sem vergonha nenhuma?'
];

const goalVotes = [
  'Quem vai viajar pra um lugar novo em 2027?',
  'Quem vai trocar de carro ou moto em 2027?',
  'Quem vai aprender uma coisa nova em 2027?',
  'Quem vai juntar mais dinheiro em 2027?',
  'Quem vai casar ou noivar em 2027?',
  'Quem vai mudar de emprego em 2027?',
  'Quem vai ficar mais saudável em 2027?',
  'Quem vai realizar o maior sonho em 2027?'
];

const openPrompts = [
  'Se eu ganhasse na loteria amanhã, a primeira coisa que eu faria é...',
  'O melhor momento da nossa família em 2026 foi...',
  'Em 2027, eu finalmente vou...',
  'Se a nossa família fosse um filme, o nome seria...',
  'A comida que não pode faltar na ceia é...',
  'Meu maior aprendizado de 2026 foi...'
];

const drawingPrompts = [
  'Desenhe um foguete.', 'Desenhe um cachorro de óculos de sol.', 'Desenhe a casa dos seus sonhos.',
  'Desenhe um bolo de aniversário.', 'Desenhe um peixe fora d’água.'
];

function shuffle(items) {
  const out=[...items];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
function uniqueByQuestion(items) {
  const seen=new Set();
  return items.filter(q=>{const text=typeof q==='string'?q:q.question;const key=text.trim().toLocaleLowerCase('pt-BR');if(seen.has(key))return false;seen.add(key);return true;});
}
function quizRound(q,id,title,multiplier=1) {
  const options=[...q.options], correct=typeof q.answer==='number'?q.options[q.answer]:q.answer;
  const mixed=shuffle(options);
  return {id,type:'quiz',title,question:q.question,options:mixed,answer:mixed.indexOf(correct),seconds:20,multiplier};
}
function voteSimilarity(a,b) {
  const ignored=new Set(['quem','que','vai','é','o','a','os','as','de','da','do','em','na','no','pra','para','mais','sempre','ser','um','uma']);
  const words=text=>new Set(text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]+/g).filter(w=>w.length>2&&!ignored.has(w)));
  const aa=words(a),bb=words(b),both=[...aa].filter(w=>bb.has(w)).length;
  return both/Math.max(1,new Set([...aa,...bb]).size);
}
function pickVotes(pool,count) {
  const candidates=shuffle(uniqueByQuestion(pool)),chosen=[];
  for(const question of candidates)if(chosen.length<count&&chosen.every(other=>voteSimilarity(question,other)<0.4))chosen.push(question);
  for(const question of candidates)if(chosen.length<count&&!chosen.includes(question))chosen.push(question);
  return chosen;
}
function buildGameRounds() {
  const usedQuiz=new Set();
  const takeQuiz=pool=>{const candidate=shuffle(uniqueByQuestion(pool)).find(q=>!usedQuiz.has(q.question.trim().toLocaleLowerCase('pt-BR')));if(!candidate)throw new Error('O banco não tem perguntas suficientes sem repetição.');usedQuiz.add(candidate.question.trim().toLocaleLowerCase('pt-BR'));return candidate;};
  const easy=[takeQuiz(quizEasy),takeQuiz(quizEasy)];
  const medium=takeQuiz(quizMedium),brazil=takeQuiz(quizBrazil),newYear=takeQuiz(quizNewYear),hard=takeQuiz(quizHard);
  const family=pickVotes(familyVotes,3), goals=shuffle(goalVotes), opens=shuffle(openPrompts), drawings=shuffle(drawingPrompts);
  const schedule=[
    quizRound(easy[0],'quiz-facil-1','Aquecimento'),
    quizRound(easy[1],'quiz-facil-2','Aquecimento'),
    {id:'familia-1',type:'person',title:'Votação da família',question:family[0],seconds:25},
    quizRound(brazil,'quiz-brasil','Quiz Brasil'),
    {id:'meta-1',type:'person',title:'Metas para 2027',question:goals[0],seconds:25},
    quizRound(medium,'quiz-medio','Conhecimentos gerais'),
    {id:'aberta-1',type:'open',title:'Metas e promessas',question:opens[0],seconds:35},
    {id:'desenho-1',type:'drawing',title:'Hora de desenhar',question:drawings[0],seconds:60},
    {id:'familia-2',type:'person',title:'Votação da família',question:family[1],seconds:25},
    quizRound(newYear,'quiz-ano-novo','Ano Novo e festas'),
    {id:'meta-2',type:'person',title:'Metas para 2027',question:goals[1],seconds:25},
    {id:'desenho-2',type:'drawing',title:'Hora de desenhar',question:drawings[1],seconds:60},
    {id:'aberta-2',type:'open',title:'Complete a frase',question:opens[1],seconds:35},
    {id:'familia-3',type:'person',title:'Votação da família',question:family[2],seconds:25},
    quizRound(hard,'quiz-final','Final valendo o dobro',2)
  ];
  return schedule;
}

const rounds=buildGameRounds();
const suggestions=['Henrique','Paola','Tainan','Pamela','Nega','Renato','Duda','Lázaro','Lili','Washington','Kauane'];
module.exports={rounds,buildGameRounds,quizCategories:{easy:quizEasy,medium:quizMedium,brazil:quizBrazil,newYear:quizNewYear,hard:quizHard},familyVotes,goalVotes,openPrompts,drawingPrompts,suggestions};
