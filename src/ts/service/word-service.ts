import { Asserts } from 'ts/util/asserts';
import { IAjaxManagerResultCallback, AjaxTryCatch } from '@cui/core';
import { Word, WordHome, FiveTypeWords } from 'ts/constant/word';
import { SortUtil } from 'ts/util/sort-util';

export interface WordSearch {
	word?: string;
	num?: number | string;
	/** 五行，'guess' 為推定的字 */
	type?: string;
}

export interface WordParseResult {
	words: Word[];
	/** 字典沒有的字 */
	missing: string[];
}



/**
 */
export class WordService {

	@AjaxTryCatch(1)
	public static findAll(formData, callback: IAjaxManagerResultCallback<Word[]>) {
		callback({ success: true, data: WordHome.words });
	}

	/**
	 * 依條件查詢，不會變動字典原本的順序
	 * @param search 可一次輸入多個字
	 * @param sort
	 */
	@AjaxTryCatch(2)
	public static search(search: WordSearch, sort: string[], callback: IAjaxManagerResultCallback<Word[]>) {
		let word = (search.word || '').trim();
		let num = Number(search.num) || 0;
		let type = search.type || '';
		let data = WordHome.words.filter(w => {
			return (!word || word.indexOf(w.word) != -1)
				&& (!num || w.num == num)
				&& (!type || (type == 'guess' ? w.guess : w.type == type));
		});
		callback({ success: true, data: SortUtil.sort(sort, data) });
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
		Asserts.notNull(formData.num, 'num' + Asserts.NotNullMessage);
		let num = Number(formData.num);
		if (!(num > 0) || num % 1 != 0) {
			throw new Error('筆劃必須是大於 0 的整數');
		}
		let old = WordHome.wordMap[formData.word];
		if (!old) {
			throw new Error(formData.word + ' not exist;');
		}
		if (old.type != formData.type) {
			old.type = formData.type;
			delete old.guess;
		}
		old.sound = formData.sound;
		old.content = formData.content;
		old.num = num;
		WordHome.buildIndex();
		callback({ success: true });
	}


	@AjaxTryCatch(1)
	public static remove(formData: Word, callback: IAjaxManagerResultCallback) {
		Asserts.notNull(formData, 'data' + Asserts.NotNullMessage);
		Asserts.notEmpty(formData.word, 'word' + Asserts.NotEmptyMessage);
		let index = WordHome.words.indexOf(formData);
		if (index != -1) {
			WordHome.words.splice(index, 1);
			WordHome.buildIndex();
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
