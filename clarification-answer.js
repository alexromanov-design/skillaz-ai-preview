import { returnsSearchReply, searchReply } from './model.js?v=entries-1';

export function answer(text) {
  if (/переговор/i.test(text)) return searchReply('обучение по переговорам');
  if (/видео|вебинар|памятк|файл|стать|инструкц|аудио/i.test(text)) return searchReply(text);
  if (/чек/i.test(text)) return returnsSearchReply('receipt');
  if (/интернет|онлайн|на сайте/i.test(text)) return returnsSearchReply('online');
  if (/обучен|курс/i.test(text)) return returnsSearchReply('learning');
  if (/правил|регламент|возврат/i.test(text)) return returnsSearchReply('general');
  return { text: 'В демо доступны возвраты и обучение по переговорам. Какую тему хотите посмотреть?',
    actions: [['Правила возврата', 'choose:general'], ['Обучение по переговорам', 'topic']] };
}
