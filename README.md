# 🎉 Ano Novo Game — Réveillon em Família

Jogo de festa multiplayer pra família: uma tela na TV (ou notebook) mostra o jogo e todo mundo joga pelo celular, entrando via QR Code. A foto tirada na hora vira figurinha, cada jogador entra com um Pix de R$ 10 e o vencedor leva o bolo (o prêmio acumulado).

## Como funciona

- O anfitrião (host) cria a sala e mostra o QR Code na tela.
- Cada jogador entra pelo celular, tira a foto e vira figurinha no jogo.
- São 15 rodadas de quiz, votação em pessoa, desenho e completar a frase.
- Ranking ao vivo durante o jogo e pódio com suspense no fim, revelando o 3º lugar, depois o 2º, e o campeão por último.

Jogo de festa multiplayer em português brasileiro para uma tela de hospedagem (TV ou notebook) e celulares. São 15 rodadas de quiz, votação em pessoa, desenho e frase/resposta aberta, com ranking top 8 e pódio sincronizado.

## Tecnologias

- Node.js
- Express
- Socket.IO
- HTML, CSS e JavaScript
- Tema visual scrapbook

## Rodar no dia da festa

1. Instale Node.js 20 ou mais novo.
2. Na primeira vez, rode `npm install` nesta pasta. Depois, rode `npm start`.
3. Abra `http://localhost:3000` no computador anfitrião e crie a sala. Também pode abrir o endereço IP para celulares que o terminal mostra.
4. Mostre o QR. O celular abre diretamente a entrada da sala; cada pessoa informa o código (já preenchido), nome, emoji e foto opcional.
5. O anfitrião marca manualmente os Pix de R$ 10, confere o prêmio acumulado e começa. Pode pausar, avançar, voltar ao lobby ou reiniciar.

Se o QR não abrir, no celular use o endereço IP de celulares mostrado no terminal e informe o código da sala.

## O que mudou na experiência

- Tema scrapbook com cores por tipo de rodada, letras recortadas, perguntas em tiras de papel, fita adesiva e animações curtas.
- Lobby em grade de adesivos, entrada animada de jogadores, cartão de QR/código, contador e prêmio. O anfitrião marca Pix e avança as etapas.
- Foto opcional na entrada: câmera ou galeria. O navegador recorta em círculo, reduz para 256×256 e comprime antes de enviar; sem foto, o emoji vira o adesivo.
- Fotos e emojis acompanham cada pessoa no lobby, escolhas, resultados, ranking e pódio. Reconexão no mesmo navegador preserva foto e pontos.
- Votação em pessoa mostra o total de votos recebidos, sem revelar escolhas durante a votação; o resultado mostra quem votou em quem, coroa a pessoa mais votada e marca empates.
- Quiz revela a resposta em letras animadas, exibe quem acertou e identifica as alternativas erradas marcadas.
- Desenhos e respostas abertas aparecem anonimamente conforme chegam. Durante a votação, as respostas embaralham, o autor fica oculto e o resultado revela autoria e votos.
- Ranking destaca top 8 e mostra os demais em colunas compactas, com posição e movimento em relação à rodada anterior.
- Pódio sincronizado: o anfitrião revela terceiro, segundo e primeiro lugar com um clique por colocação; todos veem a mesma sequência e o campeão aparece por último.

O conteúdo e a ordem do jogo continuam em [`data/rounds.js`](data/rounds.js); o arquivo não foi alterado nesta etapa.

## Teste automatizado

```powershell
npm test
```

A simulação conecta quatro jogadores, dois com uma foto de teste e dois sem foto, percorre as 15 rodadas e verifica respostas ao vivo, votos, pontuação, ordem do ranking, três etapas do pódio e reconexão com foto e pontos. Ela testa o estado multiplayer no servidor; a câmera e a compressão da imagem devem ser conferidas manualmente no navegador.

## Teste manual das telas

1. **Lobby e QR:** abra a tela do anfitrião, escaneie o QR com celulares e confirme que a entrada mostra o código já preenchido.
2. **Foto e fallback:** entre em um celular com selfie/foto e em outro só com emoji. Confira adesivos e nomes no lobby; marque Pix e veja o selo/prêmio.
3. **Quiz:** jogue um quiz com respostas certas e erradas; confira a fileira de acertos e as etiquetas com alternativas e nomes.
4. **Votação em pessoa:** vote pelo celular e confira no anfitrião o contador e os mini-adesivos de quem votou; depois confira barras, coroas e empate.
5. **Desenho e frase:** observe cartões entrando enquanto as pessoas enviam, contadores e tempo. Vote e confira que o autor aparece só na revelação.
6. **Ranking e pódio:** avance até o ranking e veja as posições. No pódio, use **Revelar 3º lugar**, **Revelar 2º lugar** e **Revelar 1º lugar** no anfitrião.

O mesmo navegador guarda a sessão de jogador. Para zerar um teste local, use **Reiniciar** no anfitrião. Não feche o processo Node durante a festa.

## Status

Jogo funcionando e testado, com entrada pelo celular via QR Code. Próximos passos: rodar online e personalização por formulário.
