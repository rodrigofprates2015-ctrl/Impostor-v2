const words = [
  'banana','cadeira','janela','tartaruga','carro','computador','chave','livro','pizza','guitarra'
];

export function getRandomWord() {
  return words[Math.floor(Math.random() * words.length)];
}
