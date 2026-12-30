export interface Word {
    /** 康熙字典筆劃 */
    num: number;
    word: string;
    /** 注音，讀音不詳為空字串 */
    sound: string;
    /** 字義，未收錄為空字串 */
    content: string;
    /** 字義是教育部《重編國語辭典修訂本》的原文，授權規定不能修改 */
    moe?: boolean;
    /** 本站的補充說明，不屬於教育部的內容 */
    note?: string;
    /** 五行，未收錄為空字串 */
    type: string;
    /** 五行依部首、聲母或部件推定，沒有其他資料佐證 */
    guess?: boolean;
    /** 補充字（簡化字、異體字、極罕用字），放在 words-extra.js，可以查詢，不列入選字 */
    extra?: boolean;
    /** 罕用字 */
    rare?: boolean;
}

/** 字義使用的教育部辭典，版本編號需要和字典檔的內容一致 */
export const MoeSource = {
    name: '教育部《重編國語辭典修訂本》'
    , version: '2015_20260929'
    , url: 'http://dict.revised.moe.edu.tw/'
};

export interface IWordMap {
    [key: string]: Word;
}
export interface IWordByNumType {
    [key: string]: FiveTypeWords;
}

export interface FiveTypeWords {
    '木': Word[];
    '火': Word[];
    '土': Word[];
    '金': Word[];
    '水': Word[];
    '?': Word[];
}

declare var Words: Word[];
/** 補充字典，由 WordHome.loadExtra 載入後才存在 */
declare var WordsExtra: Word[];

export type ExtraState = 'none' | 'loading' | 'loaded' | 'error';

export abstract class WordHome {
    public static words: Word[] = Words;
    public static wordMap: IWordMap = {};
    public static wordByNumType: IWordByNumType = {};
    /** 補充字典的載入狀態 */
    public static extraState: ExtraState = 'none';
    private static extraListeners: (() => void)[] = [];

    /**
     * 在背景載入補充字典，避免拖慢首頁。載入失敗後可以再次呼叫重試
     */
    public static loadExtra() {
        if (WordHome.extraState == 'loading' || WordHome.extraState == 'loaded') {
            return;
        }
        WordHome.extraState = 'loading';
        let script = document.createElement('script');
        script.async = true;
        script.src = 'assets/js/words-extra.js';
        script.onload = () => {
            WordsExtra.forEach(w => WordHome.words.push(w));
            WordHome.buildIndex();
            WordHome.extraState = 'loaded';
            WordHome.extraListeners.slice().forEach(listener => listener());
        };
        script.onerror = () => {
            WordHome.extraState = 'error';
            script.parentNode.removeChild(script);
        };
        document.body.appendChild(script);
    }

    /**
     * 補充字典載入完成時通知，回傳取消通知的方法
     */
    public static onExtraLoaded(listener: () => void): () => void {
        WordHome.extraListeners.push(listener);
        return () => {
            WordHome.extraListeners = WordHome.extraListeners.filter(l => l != listener);
        };
    }

    /**
     * 重新建立索引，字典內容異動後需要呼叫
     */
    public static buildIndex() {
        WordHome.wordMap = {};
        WordHome.wordByNumType = {};
        WordHome.words.forEach(w => {
            WordHome.wordMap[w.word] = w;
            if (!w.extra) {
                WordHome.getByNum(w.num)[w.type || '?'].push(w);
            }
        });
    }

    /**
     * 取得筆劃對應的字，沒有字時回傳空的分組
     * @param num 筆劃
     */
    public static getByNum(num: number): FiveTypeWords {
        let types = WordHome.wordByNumType[num];
        if (!types) {
            types = (WordHome.wordByNumType[num] = {
                '木': []
                , '火': []
                , '土': []
                , '金': []
                , '水': []
                , '?': []
            });
        }
        return types;
    }
}

WordHome.buildIndex();
WordHome.loadExtra();
