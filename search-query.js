const latinKeys = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`";
const cyrillicKeys = 'йцукенгшщзхъфывапролджэячсмитьбюё';
const searchWords = new Set(`
  найди поиск ищу найти покажи подбери собери материалы материал про по теме
  возврат возвраты возврата возвратам возвратов возврате возврату
  курс курса курсы обучение обучения программу программа программы
  инструкция инструкцию инструкции файл файлы памятка памятку памятки статью статья статьи
  видео урок элемент база базы знаний касса кассе кассу покупка покупки покупку
  когда если как что делать оформить проверить без чека чек товар магазин другого
  синтезатор космос сбой ошибка
`.trim().split(/\s+/));
const fileTypes = new Set(['pdf', 'scorm']);

function oneTypo(word, candidate) {
  const extra = candidate.length - word.length;
  if (Math.abs(extra) > 1) return false;
  let index = 0;
  while (index < word.length && word[index] === candidate[index]) index++;
  if (extra === 1) return word.slice(index) === candidate.slice(index + 1);
  if (extra === -1) return word.slice(index + 1) === candidate.slice(index);
  return word.slice(index + 1) === candidate.slice(index + 1)
    || (word[index] === candidate[index + 1] && word[index + 1] === candidate[index]
      && word.slice(index + 2) === candidate.slice(index + 2));
}

function correctWord(word) {
  if (searchWords.has(word) || fileTypes.has(word)) return word;
  const ascii = /^[a-z\[\];',.`]+$/.test(word);
  const sourceKeys = ascii ? latinKeys : cyrillicKeys;
  const targetKeys = ascii ? cyrillicKeys : latinKeys;
  const alternate = [...word].map(character => targetKeys[sourceKeys.indexOf(character)] ?? character).join('');
  if (searchWords.has(alternate) || fileTypes.has(alternate)) return alternate;

  const cyrillicWord = ascii ? alternate : word;
  if (cyrillicWord.length < 5) return word;
  const matches = [...searchWords].filter(candidate => candidate.length >= 5 && oneTypo(cyrillicWord, candidate));
  if (matches.length === 1) return matches[0];
  const sameEnding = matches.filter(candidate => candidate.endsWith(cyrillicWord.at(-1)));
  return sameEnding.length === 1 ? sameEnding[0] : word;
}

export function normalizeSearchQuery(query) {
  return query.toLowerCase().replace(/[а-яё]+|[a-z]+(?:[\[\];',.`][a-z]+)*/g, correctWord);
}

export function isReturnsMaterialExample(query) {
  return /^(?:(?:найди материал[ы]? (?:про|по теме|по)|собери материалы по теме) )?возврат(?:а|у|ом|е|ы|ов|ам|ами|ах)?[.!?]*$/i.test(query);
}
