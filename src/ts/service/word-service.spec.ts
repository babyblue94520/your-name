import { Word, WordHome } from 'ts/constant/word';
import { WordChanges } from './word-changes';
import { WordSearch, WordService } from './word-service';

describe('WordService', () => {
  const search = (form: WordSearch, sort: string[] = []): Word[] => {
    let data: Word[];
    WordService.search(form, sort, result => data = result.data);
    return data;
  };
  const modify = (word: string, change: Partial<Word>) => {
    let result;
    WordService.modify({ ...WordHome.wordMap[word], ...change }, r => result = r);
    return result;
  };
  const remove = (word: string) => WordService.remove(WordHome.wordMap[word], () => { });
  const snapshot = () => JSON.stringify(WordHome.words);

  afterEach(() => WordChanges.list.slice().forEach(c => WordChanges.restore(c)));

  it('輸入多個字時依輸入的順序列出，重複的字只列一次', () => {
    expect(search({ word: '明 林明' }).map(w => w.word)).toEqual(['明', '林']);
  });

  it('依注音找字，沒有聲調時不分聲調', () => {
    let all = search({ word: 'ㄇㄧㄥ' });
    expect(new Set(all.map(w => w.sound.replace(/[ˊˇˋ˙]/g, '')))).toEqual(new Set(['ㄇㄧㄥ']));
    let second = search({ word: 'ㄇㄧㄥˊ' });
    expect(second.map(w => w.word)).toContain('明');
    expect(second.length).toBeLessThan(all.length);
    expect(search({ word: 'ㄌㄧㄣˉ' }).every(w => w.sound == 'ㄌㄧㄣ')).toBe(true);
    expect(search({ word: 'ㄇㄧㄥ', type: '火' }).every(w => w.type == '火')).toBe(true);
  });

  it('依字義與範圍找字', () => {
    let data = search({ content: '水流' });
    expect(data.length).toBeGreaterThan(0);
    expect(data.every(w => (w.content + w.note).includes('水流'))).toBe(true);
    expect(search({ filter: 'rare' }).every(w => w.rare)).toBe(true);
    expect(search({ filter: 'guess' }).every(w => w.guess)).toBe(true);
  });

  it('教育部的字義不能修改，只能改本站補充', () => {
    let word = WordHome.wordMap['明'];
    let content = word.content;
    expect(word.moe).toBe(true);
    modify('明', { content: '測試', note: ' 補充 ' });
    expect(word.content).toBe(content);
    expect(word.note).toBe('補充');
    expect(search({ word: '明', content: '補充' }).length).toBe(1);
    modify('明', { note: '' });
    expect(WordChanges.list).toEqual([]);
  });

  it('改回原本的內容後，不算修改', () => {
    let num = WordHome.wordMap['明'].num;
    modify('明', { num: num + 1 });
    expect(WordChanges.list.map(c => c.origin.num)).toEqual([num]);
    expect(WordChanges.isUnsaved(false)).toBe(true);
    modify('明', { num: num });
    expect(WordChanges.list).toEqual([]);
    expect(WordChanges.isUnsaved(false)).toBe(false);
  });

  it('還原後字典與原本完全相同，包含順序', () => {
    let before = snapshot();
    let guess = search({ filter: 'guess' })[0].word;
    let [a, b, c] = WordHome.words.slice(5, 8).map(w => w.word);
    modify(guess, { guess: false });
    modify(b, { num: 99, note: '測試' });
    [a, b, c].forEach(remove);
    expect(WordHome.wordMap[b]).toBeUndefined();
    [b, c, a, guess].forEach(w => WordChanges.restore(WordChanges.list.find(x => x.origin.word == w)));
    expect(snapshot()).toBe(before);
    expect(WordChanges.list).toEqual([]);
  });

  it('筆劃或讀音錯誤時不修改', () => {
    expect(modify('明', { num: null }).success).toBe(false);
    expect(modify('明', { sound: 'ming' }).success).toBe(false);
    expect(WordChanges.list).toEqual([]);
  });

  it('下載後不再提醒，之後還原則需要重新下載', () => {
    modify('明', { num: 99 });
    WordChanges.markDownloaded(false);
    expect(WordChanges.isUnsaved(false)).toBe(false);
    WordChanges.restore(WordChanges.list[0]);
    expect(WordChanges.isUnsaved(false)).toBe(true);
    WordChanges.markDownloaded(false);

    // 下載的檔案沒有修改，刪除後還原不需要再下載
    remove('明');
    WordChanges.restore(WordChanges.list[0]);
    expect(WordChanges.isUnsaved(false)).toBe(false);
  });
});
