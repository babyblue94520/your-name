import { Word, WordHome } from 'ts/constant/word';

export interface WordChange {
  /** 字典裡的資料，已刪除時為刪除前的資料 */
  word: Word;
  /** 修改前的內容 */
  origin: Word;
  removed: boolean;
}

/**
 * 記錄這次開啟網頁後對字典的修改，可以逐字還原。重新整理後字典會回到原本的內容
 */
export abstract class WordChanges {
  public static list: WordChange[] = [];
  /** 有修改還沒下載的字典檔 */
  private static unsaved = { main: false, extra: false };
  /** 下載過的字典檔是否含有修改，有的話之後還原也要重新下載 */
  private static downloaded = { main: false, extra: false };
  /** 字在字典檔的順序，還原刪除的字時放回原位 */
  private static order = new Map<Word, number>();

  public static modify(word: Word, change: () => void) {
    let record = WordChanges.find(word);
    let origin = record ? record.origin : { ...word };
    change();
    let changed = JSON.stringify(origin) != JSON.stringify(word);
    if (changed && !record) {
      WordChanges.list.push({ word: word, origin: origin, removed: false });
    } else if (!changed && record) {
      WordChanges.drop(record);
    }
    WordChanges.update(word);
  }

  public static remove(word: Word) {
    WordHome.words.forEach(w => {
      if (!WordChanges.order.has(w)) {
        WordChanges.order.set(w, WordChanges.order.size);
      }
    });
    WordHome.words.splice(WordHome.words.indexOf(word), 1);
    let record = WordChanges.find(word);
    if (record) {
      record.removed = true;
    } else {
      WordChanges.list.push({ word: word, origin: { ...word }, removed: true });
    }
    WordChanges.update(word);
  }

  /**
   * 還原成修改前的內容，刪除的字放回原位
   */
  public static restore(record: WordChange) {
    let word = record.word;
    // 先清空再放回，欄位順序才會和原本的檔案相同
    Object.keys(word).forEach(key => delete word[key]);
    Object.assign(word, record.origin);
    if (record.removed) {
      let order = WordChanges.order.get(word);
      let index = WordHome.words.findIndex(w => !(WordChanges.order.get(w) < order));
      WordHome.words.splice(index == -1 ? WordHome.words.length : index, 0, word);
    }
    WordChanges.drop(record);
    WordChanges.update(word);
  }

  public static isUnsaved(extra: boolean): boolean {
    return WordChanges.unsaved[extra ? 'extra' : 'main'];
  }

  public static markDownloaded(extra: boolean) {
    let file = extra ? 'extra' : 'main';
    WordChanges.unsaved[file] = false;
    WordChanges.downloaded[file] = WordChanges.hasChange(extra);
    WordChanges.watchLeave();
  }

  private static find(word: Word): WordChange {
    return WordChanges.list.find(c => c.word == word);
  }

  private static hasChange(extra: boolean): boolean {
    return WordChanges.list.some(c => !!c.word.extra == extra);
  }

  private static drop(record: WordChange) {
    WordChanges.list = WordChanges.list.filter(c => c != record);
  }

  private static update(word: Word) {
    let file = word.extra ? 'extra' : 'main';
    WordChanges.unsaved[file] = WordChanges.downloaded[file]
      || WordChanges.hasChange(!!word.extra);
    WordHome.buildIndex();
    WordChanges.watchLeave();
  }

  /**
   * 有修改還沒下載時，離開或重新整理網頁前先提醒
   */
  private static watchLeave() {
    if (WordChanges.unsaved.main || WordChanges.unsaved.extra) {
      window.addEventListener('beforeunload', WordChanges.onLeave);
    } else {
      window.removeEventListener('beforeunload', WordChanges.onLeave);
    }
  }

  private static onLeave = (e: Event) => e.preventDefault();
}
