const { test } = require('node:test');
const assert = require('node:assert/strict');
const { quizCategories } = require('../data/rounds');
const family = require('../data/familia');
const moreOrLess = require('../data/mais-ou-menos');
const songs = require('../data/musicas');
const emojis = require('../data/emoji');
const blurredPhotos = require('../data/fotos');

test('bancos editáveis têm quantidade e formato válidos',()=>{
  const quiz=Object.values(quizCategories).flat();
  assert.equal(quiz.length,33);
  assert.equal(new Set(quiz.map(item=>item.question)).size,33);
  for(const item of quiz){assert.equal(item.options.length,4);assert.ok(item.options.includes(item.answer));}
  assert.equal(family.pessoas.length,6);
  assert.equal(family.verdadeMentira.length,5);
  assert.equal(family.frases.length,6);
  assert.equal(moreOrLess.length,12);
  assert.equal(songs.length,20);
  assert.equal(emojis.length,12);
  assert.equal(blurredPhotos.length,4);
  for(const item of songs){assert.equal(item.opcoes.length,4);assert.ok(Number.isInteger(item.certa)&&item.certa>=0&&item.certa<4);assert.ok(item.trecho.includes('___'));}
});
