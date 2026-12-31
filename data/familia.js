// Troque os nomes pelos da família e edite as pistas, afirmações e frases antes de jogar.
// Em “pistas”, a primeira é a mais difícil e a última deve ser a mais fácil.
const pessoas = [
  { nome: 'Henrique', pistas: ['Gosta de resolver problemas com calma.', 'Costuma ajudar quando alguém precisa.', 'Seu nome começa com H.'] },
  { nome: 'Paola', pistas: ['Tem um jeito próprio de organizar os planos.', 'Gosta de conversar com a família.', 'Seu nome começa com P.'] },
  { nome: 'Tainan', pistas: ['Sempre encontra assunto para uma conversa.', 'Gosta de estar por perto nas reuniões.', 'Seu nome começa com T.'] },
  { nome: 'Pamela', pistas: ['Costuma reparar nos detalhes.', 'Gosta de guardar lembranças dos encontros.', 'Seu nome começa com P.'] },
  { nome: 'Nega', pistas: ['É lembrada pelo apelido carinhoso.', 'Tem lugar garantido nas conversas da família.', 'Seu apelido é Nega.'] },
  { nome: 'Renato', pistas: ['Gosta de participar quando a família se reúne.', 'Costuma ter uma história para contar.', 'Seu nome começa com R.'] }
];

// Exemplos fictícios/editáveis. Atualize as afirmações para refletirem a pessoa indicada.
const verdadeMentira = [
  { pessoa: 'Henrique', afirmacoes: ['Já fez uma viagem de avião.', 'Sabe tocar violino.', 'Gosta de sobremesa.'], falsa: 1 },
  { pessoa: 'Paola', afirmacoes: ['Já acampou na praia.', 'Prefere café a chá.', 'Já morou em outro país.'], falsa: 2 },
  { pessoa: 'Tainan', afirmacoes: ['Gosta de cozinhar.', 'Já correu uma maratona.', 'Tem uma música favorita para festas.'], falsa: 1 },
  { pessoa: 'Pamela', afirmacoes: ['Gosta de tirar fotos.', 'Já visitou a Lua.', 'Tem uma comida preferida.'], falsa: 1 },
  { pessoa: 'Nega', afirmacoes: ['Gosta de reunir a família.', 'Já pilotou um submarino.', 'Tem uma lembrança favorita de festa.'], falsa: 1 }
];

// Exemplos editáveis; troque cada pessoa por alguém que esteja na sala.
const frases = [
  { frase: 'Já estou chegando, só falta sair de casa.', pessoa: 'Henrique' },
  { frase: 'Quem quer mais um pouquinho?', pessoa: 'Paola' },
  { frase: 'Essa história eu já contei?', pessoa: 'Tainan' },
  { frase: 'Vamos tirar uma foto todo mundo junto.', pessoa: 'Pamela' },
  { frase: 'Guarda um pedaço para amanhã.', pessoa: 'Nega' },
  { frase: 'Deixa que eu resolvo isso rapidinho.', pessoa: 'Renato' }
];

module.exports = { pessoas, verdadeMentira, frases };
