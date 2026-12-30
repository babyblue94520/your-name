import { LuckLevel } from './luck-util';

export interface ScoreItem {
    name: string;
    luck: string;
    /** 比重，也就是這一項的滿分 */
    weight: number;
    /** 得分 */
    score: number;
}

export interface ScoreLevel {
    name: string;
    /** 最低總分 */
    min: number;
    /** 顯示顏色 */
    level: LuckLevel;
}

export interface NameScore {
    total: number;
    level: ScoreLevel;
    items: ScoreItem[];
}

/**
 * 姓名總分。輕重順序參考姓名學，比重與分數為本站自訂。
 * 天格由姓決定，只透過三才計入
 */
export abstract class ScoreUtil {
    /** 比重，合計 100 */
    public static readonly weights = [
        { name: '人格', weight: 30, reason: '姓名的核心，影響一生' }
        , { name: '三才', weight: 25, reason: '天、人、地三格的五行是否相生' }
        , { name: '總格', weight: 20, reason: '中晚年與整體運勢' }
        , { name: '地格', weight: 15, reason: '青少年時期的運勢' }
        , { name: '外格', weight: 10, reason: '人際與外在環境' }
    ];

    /** 等級，由高到低 */
    public static readonly levels: ScoreLevel[] = [
        { name: '優', min: 90, level: 'good' }
        , { name: '良', min: 75, level: 'good' }
        , { name: '普通', min: 60, level: 'normal' }
        , { name: '較弱', min: 0, level: 'bad' }
    ];

    /** 吉凶換算的分數，滿分 100 */
    private static readonly points = {
        '大吉': 100
        , '吉': 100
        , '吉多於凶': 80
        , '半吉': 70
        , '平': 60
        , '凶多吉少': 50
        , '中凶': 40
        , '凶': 30
    };

    public static getPoint(luck: string): number {
        let point = ScoreUtil.points[luck];
        if (point === undefined) {
            throw new Error('沒有對應的分數：' + luck);
        }
        return point;
    }

    /**
     * 計算總分
     * @param lucks 各項的吉凶，鍵為項目名稱
     */
    public static calculate(lucks: { [name: string]: string }): NameScore {
        let sum = 0;
        let items = ScoreUtil.weights.map(w => {
            // 先以整數相加，避免小數誤差影響等級
            let value = w.weight * ScoreUtil.getPoint(lucks[w.name]);
            sum += value;
            return { name: w.name, luck: lucks[w.name], weight: w.weight, score: value / 100 };
        });
        let total = sum / 100;
        return { total: total, level: ScoreUtil.levels.find(l => total >= l.min), items: items };
    }
}
