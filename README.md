# Réveillon em Família

Jogo de festa multiplayer em português brasileiro para a tela do anfitrião e os celulares da família. Usa Node.js, Express e Socket.IO. Mantém o visual scrapbook, a sala com QR e código de quatro letras, entrada sem cadastro, Pix manual de R$ 10, foto-figurinha e reconexão com nome, foto e pontos.

## Rodar a festa

1. Instale Node.js 20 ou mais novo.
2. Na primeira vez, rode `npm install`; depois use `npm start`.
3. No computador anfitrião, abra `http://localhost:3000` e crie a sala.
4. Mostre o QR. Os celulares devem estar no mesmo Wi-Fi do computador. Se o QR não abrir, use o endereço IPv4 que o terminal mostra para os celulares e digite o código de quatro letras.
5. Confira os 20 tipos de rodada no lobby. Use **Sortear de novo** se quiser mudar a ordem e **Começar** quando a família estiver pronta.

O jogo tem 10 quizzes, 4 desenhos e 6 tipos jogáveis diferentes. A última rodada é sempre quiz valendo o dobro. O histórico de conteúdos fica em `data/historico-perguntas.json` e sobrevive ao reinício do servidor. O botão **Zerar histórico** no lobby reinicia os ciclos.

## Editar perguntas e desafios

Todos os conteúdos editáveis ficam em `data/`:

- `rounds.js`: 33 perguntas gerais, organizadas por tema e dificuldade, além dos prompts de desenho. Cada quiz precisa de `question`, quatro `options` e `answer` igual ao texto de uma alternativa.
- `familia.js`: nomes e três pistas para **Quem sou eu?**, cinco conjuntos de afirmações para **Verdade ou mentira**, e frases/pessoas para **Quem disse isso?**. Atualize nomes e detalhes para as pessoas que entram na sala.
- `mais-ou-menos.js`: 12 perguntas numéricas no formato `{ pergunta, resposta, unidade }`. Troque as idades de exemplo pelos valores corretos da família.
- `musicas.js`: 20 desafios no formato `{ trecho, opcoes, certa, artista }`. Edite ou acrescente conteúdo autorizado; `certa` é o índice correto entre 0 e 3.
- `emoji.js`: 12 sequências no formato `{ emojis, opcoes, certa, categoria }`.
- `fotos.js`: alternativas e caminho de cada imagem borrada.
- `historico-perguntas.json`: controle persistente anti-repetição. Não é necessário editá-lo manualmente.

As quatro imagens de exemplo de **Foto borrada** ficam em `public/fotos-rodada/` como SVGs de formas simples. Para trocar por fotos da família, coloque imagens na mesma pasta e atualize os caminhos em `data/fotos.js`.

O banco de quizzes tem 33 itens, então cada partida pode usar 10 perguntas novas antes de esgotar o ciclo. Ao faltar conteúdo para uma partida inteira de uma categoria, o histórico dessa categoria reinicia e a seleção evita repetir um item dentro da mesma partida.

## Forçar tipos para teste manual

No PowerShell, informe um ou mais tipos antes de iniciar o servidor. Os tipos informados entram na composição, junto com outros tipos sorteados até completar seis:

```powershell
$env:FORCAR_TIPOS = "quem-sou-eu,emoji"
npm start
```

Valores aceitos: `quem-sou-eu`, `mais-ou-menos`, `verdade-mentira`, `complete-musica`, `emoji`, `foto-borrada` e `quem-disse`. Para voltar ao sorteio normal, feche esse terminal ou rode `$env:FORCAR_TIPOS = ""` antes de iniciar.

Para testar no celular, abra a sala no computador, escaneie o QR e entre pelo menos com dois celulares conectados ao mesmo Wi-Fi. Nomes usados em `data/familia.js` precisam corresponder aos nomes digitados no lobby para os modos que dependem de uma pessoa cadastrada no conteúdo.

## Testes automatizados

```powershell
npm.cmd test
```

A suíte valida a quantidade e o formato dos bancos, a ordem de 20 rodadas, a seleção anti-repetição, o bônus linear de velocidade e uma partida completa simulada com seis jogadores, incluindo pontuação, final dobrada, reconexão e pódio.
