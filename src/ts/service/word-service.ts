import { Asserts } from 'ts/util/asserts';
import { IAjaxManagerResultCallback, AjaxTryCatch } from '@cui/core';
import { Word, WordHome, FiveTypeWords } from 'ts/constant/word';
import { SortUtil } from 'ts/util/sort-util';
import { WordChanges } from 'ts/service/word-changes';

/** 可選字、罕用字、補充字、五行推定、讀音不詳、字義待考 */
export type WordFilter = 'main' | 'rare' | 'extra' | 'guess' | 'noSound' | 'noContent';

const Filters: { [key in WordFilter]: (word: Word) => boolean } = {
	main: w => !w.extra
	, rare: w => !!w.rare
	, extra: w => !!w.extra
	, guess: w => !!w.guess
	, noSound: w => !w.sound
	, noContent: w => !w.content || w.content.indexOf('字義待考') != -1
};

const Tones = /[ˉˊˇˋ˙]/g;
const Sound = /^[\u3105-\u312f\u31a0-\u31bfˉˊˇˋ˙]+$/;

export interface WordSearch {
	/** 一個或多個字，或是注音 */
	word?: string;
	/** 字義包含的文字 */
	content?: string;
	num?: number | string;
	type?: string;
	filter?: WordFilter | '';
}

export interface WordParseResult {
	words: Word[];
	/** 字典沒有的字 */
	missing: string[];
}



/**
 */
export class WordService {

	/**
	 * 依條件查詢，不會變動字典原本的順序。輸入多個字時依輸入的順序列出
	 * @param search
	 * @param sort
	 */
	@AjaxTryCatch(2)
	public static search(search: WordSearch, sort: string[], callback: IAjaxManagerResultCallback<Word[]>) {
		let word = (search.word || '').replace(/\s/g, '');
		let content = (search.content || '').trim();
		let num = Number(search.num) || 0;
		let type = search.type || '';
		let filter = Filters[search.filter];
		let words = WordHome.words;
		if (WordService.isSound(word)) {
			words = WordService.findBySound(word);
		} else if (word) {
			words = Array.from(new Set(WordService.parse(word).words));
		}
		let data = words.filter(w => {
			return (!num || w.num == num)
				&& (!type || w.type == type)
				&& (!filter || filter(w))
				&& (!content || w.content.indexOf(content) != -1 || (w.note || '').indexOf(content) != -1);
		});
		callback({ success: true, data: SortUtil.sort(sort, data) });
	}

	/**
	 * 是否只有注音符號
	 */
	public static isSound(text: string): boolean {
		return Sound.test((text || '').replace(/\s/g, ''));
	}

	/**
	 * 依注音找字，沒有聲調時不分聲調。沒有完全相同的讀音時，列出開頭相同的字
	 */
	private static findBySound(sound: string): Word[] {
		let base = sound.replace(Tones, '');
		if (base != sound) {
			// 一聲在字典裡不標聲調
			let full = sound.replace('ˉ', '');
			return WordHome.words.filter(w => w.sound == full);
		}
		let words = WordHome.words.filter(w => w.sound.replace(Tones, '') == base);
		return words.length ? words : WordHome.words.filter(w => w.sound.replace(Tones, '').startsWith(base));
	}

	/**
	 * 將輸入的文字轉換成字典資料
	 * @param text
	 */
	public static parse(text: string): WordParseResult {
		let result: WordParseResult = { words: [], missing: [] };
		Array.from((text || '').replace(/\s/g, '')).forEach(c => {
			// 相容字（例如「\uF9D7」）統一成標準的漢字再查
			let word = WordHome.wordMap[c] || WordHome.wordMap[c.normalize('NFC')];
			if (word) {
				result.words.push(word);
			} else {
				result.missing.push(c);
			}
		});
		return result;
	}

	/**
	 * 字典找不到字時的提示，補充字典還沒載入完成時請使用者稍候
	 * @param missing 找不到的字
	 */
	public static missingMessage(missing: string[]): string {
		let text = '字典找不到「' + missing.join('、') + '」，';
		switch (WordHome.extraState) {
			case 'loaded':
				return text + '請確認是否有打錯';
			case 'loading':
				return text + '罕用字還在載入，請稍候再試';
			default:
				WordHome.loadExtra();
				return text + '罕用字載入失敗，正在重試，請稍候再試';
		}
	}

	@AjaxTryCatch(1)
	public static modify(formData: Word, callback: IAjaxManagerResultCallback) {
		Asserts.notNull(formData, 'data' + Asserts.NotNullMessage);
		Asserts.notEmpty(formData.word, 'word' + Asserts.NotEmptyMessage);
		let num = Number(formData.num);
		if (!(num > 0) || num % 1 != 0) {
			throw new Error('筆劃必須是大於 0 的整數');
		}
		let sound = (formData.sound || '').replace(/\s/g, '').replace('ˉ', '');
		if (sound && !WordService.isSound(sound)) {
			throw new Error('讀音只能輸入注音符號');
		}
		let old = WordHome.wordMap[formData.word];
		if (!old) {
			throw new Error(formData.word + ' not exist;');
		}
		WordChanges.modify(old, () => {
			if (old.type != formData.type || !formData.guess) {
				old.type = formData.type;
				delete old.guess;
			}
			old.sound = sound;
			if (!old.moe) {
				old.content = formData.content;
			} else if ((formData.note || '').trim()) {
				old.note = formData.note.trim();
			} else {
				delete old.note;
			}
			old.num = num;
		});
		callback({ success: true });
	}


	@AjaxTryCatch(1)
	public static remove(formData: Word, callback: IAjaxManagerResultCallback) {
		Asserts.notNull(formData, 'data' + Asserts.NotNullMessage);
		Asserts.notEmpty(formData.word, 'word' + Asserts.NotEmptyMessage);
		let word = WordHome.wordMap[formData.word];
		if (word) {
			WordChanges.remove(word);
		}
		callback({ success: true });
	}

	/**
	 * @param {String} word 文字
	 * @return {Object} wordObject
	 */
	@AjaxTryCatch(1)
	public static find(word: any, callback: IAjaxManagerResultCallback<Word[]>) {
		Asserts.notEmpty(word, 'word' + Asserts.NotEmptyMessage);
		let array = [];
		for (let i in word) {
			array.push(WordHome.wordMap[word[i]]);
		}
		callback({ success: true, data: array });
	}

	@AjaxTryCatch(1)
	public static findNumType(nums: any[], callback: IAjaxManagerResultCallback<FiveTypeWords[]>) {
		Asserts.notNull(nums, '筆劃不可為空');
		let array = [];
		for (let i in nums) {
			array.push(WordHome.getByNum(nums[i]));
		}
		callback({ success: true, data: array });
	}

	/**
	 * @param {String} word 文字
	 * @return {Object} wordObject
	 */
	public static getWord(word): Word {
		return WordHome.wordMap[word];
	}

	/**
	 * @param {Array} word 文字
	 * @return {Array} wordObject
	 */
	public static getWords(words: string[]): Word[] {
		if (!words || words.length == 0) {
			return null;
		}
		let result = [];
		for (let k in words) {
			result.push(WordHome.wordMap[words[k]]);
		}
		return result;
	}
}
