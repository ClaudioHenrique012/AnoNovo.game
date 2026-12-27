# Réveillon em Família

Jogo de festa multiplayer em português brasileiro para uma tela de anfitrião (TV/notebook) e celulares. Usa Node.js, Express e Socket.IO. A sala, as respostas, o ranking, o Pix marcado pelo anfitrião e o relógio sincronizado ficam no servidor.

## Rodar no dia da festa

1. Instale Node.js 20 ou mais novo.
2. No terminal desta pasta, rode `npm install` na primeira vez e depois `npm start`.
3. Abra `http://localhost:3000` no computador anfitrião e crie a sala. Também pode abrir o endereço IP local mostrado no terminal. O QR troca `localhost` pelo IP local ao ser gerado.
4. Mostre o QR. O celular abre diretamente a entrada da sala; cada pessoa informa o código (já preenchido), apelido e emoji ou envia/tira uma foto. Celulares e anfitrião devem estar no mesmo Wi-Fi.
5. O anfitrião marca manualmente os Pix de R$ 10, confere o prêmio acumulado e começa. Pode pausar, avançar rodadas, controlar as três revelações do pódio ou reiniciar.

Se o QR não abrir, no celular use o endereço IP de celulares mostrado no terminal e informe o código. Para usar pela internet, hospede o app em um serviço Node com WebSocket/HTTPS e abra o anfitrião pelo endereço público. O estado é mantido em memória enquanto o servidor está rodando; reiniciar o processo encerra a sala.

## O que mudou na experiência

- Tema scrapbook com cores por tipo de rodada, letras recortadas, perguntas em tiras de papel, fita adesiva e botões amarelos rasgados. O layout é responsivo e mantém os textos grandes na tela do anfitrião.
- Lobby em grade de adesivos, entrada animada de jogadores, cartão de QR/código, contador e prêmio. O anfitrião marca Pix clicando no adesivo; o selo verde mostra quem pagou.
- Foto opcional na entrada: câmera ou galeria. O navegador recorta em círculo, reduz para 256×256 e comprime para JPEG em qualidade 0,7. O servidor rejeita arquivos acima de aproximadamente 300 KB comprimidos. Sem foto, continua o emoji escolhido.
- Fotos e emojis acompanham cada pessoa no lobby, escolhas, resultados, ranking e pódio. Reconexão no mesmo navegador recupera identidade, foto e pontos.
- Votação em pessoa mostra o total de votos recebidos, sem revelar escolhas durante a votação; o resultado usa barras de papel e coroa, inclusive em empate.
- Quiz revela a resposta em letras animadas, exibe quem acertou e identifica as alternativas erradas e quem marcou cada uma.
- Desenhos e respostas abertas aparecem anonimamente conforme chegam. Durante a votação, as respostas exibem contagem; depois, o autor é revelado.
- Ranking destaca top 8 e mostra os demais em colunas compactas, com posição e movimento em relação à rodada anterior.
- Pódio sincronizado: o anfitrião revela terceiro, segundo e primeiro lugar com um clique por colocação. A final mostra confete e o valor do prêmio.

O conteúdo e a ordem do jogo continuam em [`data/rounds.js`](data/rounds.js); o arquivo não foi alterado nesta atualização.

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
