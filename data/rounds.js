// Banco editável de perguntas. Acrescente itens às categorias abaixo.
const quizEasy = [
  { question: 'Qual planeta é conhecido por seus anéis mais visíveis?', options: ['Marte', 'Saturno', 'Vênus', 'Mercúrio'], answer: 'Saturno' },
  { question: 'Quantos lados tem um triângulo?', options: ['3', '4', '5', '6'], answer: '3' },
  { question: 'Qual é a moeda oficial do Brasil?', options: ['Peso', 'Real', 'Euro', 'Dólar'], answer: 'Real' },
  { question: 'Em qual direção o Sol nasce?', options: ['Norte', 'Sul', 'Leste', 'Oeste'], answer: 'Leste' },
  { question: 'Qual destes animais é um marsupial?', options: ['Canguru', 'Golfinho', 'Pinguim', 'Tartaruga'], answer: 'Canguru' },
  { question: 'Quantos minutos há em uma hora e meia?', options: ['80', '90', '100', '110'], answer: '90' },
  { question: 'Qual destes é um ingrediente básico do pão tradicional?', options: ['Farinha de trigo', 'Cacau', 'Gelatina', 'Amido de milho'], answer: 'Farinha de trigo' },
  { question: 'Qual instrumento costuma ter seis cordas?', options: ['Violão', 'Flauta', 'Pandeiro', 'Trompete'], answer: 'Violão' },
  { question: 'Qual é o maior oceano da Terra?', options: ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], answer: 'Pacífico' },
  { question: 'Que líquido as abelhas produzem a partir do néctar?', options: ['Leite', 'Mel', 'Azeite', 'Vinagre'], answer: 'Mel' }
];

const quizMedium = [
  { question: 'Qual é a capital do Canadá?', options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'], answer: 'Ottawa' },
  { question: 'Em que ano ocorreu a primeira chegada tripulada à Lua?', options: ['1965', '1969', '1972', '1975'], answer: '1969' },
  { question: 'Qual é o símbolo químico do ouro?', options: ['Ag', 'Fe', 'Au', 'Pb'], answer: 'Au' },
  { question: 'Quantos ossos tem, aproximadamente, o corpo humano adulto?', options: ['106', '206', '306', '406'], answer: '206' },
  { question: 'Em que cidade fica a Torre Eiffel?', options: ['Londres', 'Roma', 'Paris', 'Madri'], answer: 'Paris' },
  { question: 'Qual é o nome do processo pelo qual plantas usam luz para produzir alimento?', options: ['Fermentação', 'Fotossíntese', 'Evaporação', 'Digestão'], answer: 'Fotossíntese' },
  { question: 'Quantos jogadores de cada equipe ficam em quadra no basquete?', options: ['4', '5', '6', '7'], answer: '5' },
  { question: 'Qual linguagem é usada principalmente para estruturar páginas da web?', options: ['HTML', 'SQL', 'Bash', 'C'], answer: 'HTML' },
  { question: 'Qual vitamina é produzida pelo corpo com ajuda da luz solar?', options: ['Vitamina A', 'Vitamina C', 'Vitamina D', 'Vitamina K'], answer: 'Vitamina D' },
  { question: 'Qual cidade é a capital de Portugal?', options: ['Porto', 'Lisboa', 'Coimbra', 'Braga'], answer: 'Lisboa' }
];

const quizBrazil = [
  { question: 'Em que ano foi proclamada a Independência do Brasil?', options: ['1808', '1822', '1888', '1889'], answer: '1822' },
  { question: 'Qual estado brasileiro abriga a maior parte da Floresta Amazônica?', options: ['Amazonas', 'Paraná', 'Sergipe', 'Espírito Santo'], answer: 'Amazonas' },
  { question: 'Qual bioma brasileiro é conhecido por períodos de seca e vegetação adaptada?', options: ['Pampa', 'Caatinga', 'Mata de Araucárias', 'Pantanal'], answer: 'Caatinga' },
  { question: 'Qual cidade foi a primeira capital do Brasil?', options: ['Salvador', 'Brasília', 'Belo Horizonte', 'Curitiba'], answer: 'Salvador' },
  { question: 'Em qual estado fica a cidade histórica de Ouro Preto?', options: ['Minas Gerais', 'Bahia', 'Goiás', 'Pernambuco'], answer: 'Minas Gerais' }
];

const quizNewYear = [
  { question: 'Em qual mês começa o ano no calendário gregoriano?', options: ['Dezembro', 'Janeiro', 'Fevereiro', 'Março'], answer: 'Janeiro' },
  { question: 'Quantos meses formam um ano comum?', options: ['10', '11', '12', '13'], answer: '12' },
  { question: 'Qual data vem logo depois de 31 de dezembro?', options: ['1º de janeiro', '2 de janeiro', '30 de dezembro', '1º de fevereiro'], answer: '1º de janeiro' }
];

const quizHard = [
  { question: 'Qual é o símbolo químico do ferro?', options: ['Fe', 'Ir', 'Fr', 'F'], answer: 'Fe' },
  { question: 'Qual numeral romano representa cinquenta?', options: ['L', 'C', 'D', 'X'], answer: 'L' },
  { question: 'Qual camada da atmosfera concentra a maior parte do ozônio que protege a Terra?', options: ['Troposfera', 'Estratosfera', 'Mesosfera', 'Termosfera'], answer: 'Estratosfera' },
  { question: 'Qual é a unidade de medida de frequência no Sistema Internacional?', options: ['Joule', 'Hertz', 'Pascal', 'Watt'], answer: 'Hertz' },
  { question: 'Qual desses países não faz fronteira com o Brasil?', options: ['Chile', 'Peru', 'Bolívia', 'Colômbia'], answer: 'Chile' }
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
