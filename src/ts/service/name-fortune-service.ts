import { NameFortunes, NameNumFortunes, NameFortuneSociality, NameFortuneBasics, NameFortuneSuccess, NameSicks } from 'ts/data/word/name-fortunes';
import { NameFortune, NameNumFortune, NameFortuneOther, NameFortuneSick } from 'ts/data/entity/entity';
import { IAjaxManagerResultCallback } from '@cui/core';
import { SortUtil } from 'ts/util/sort-util';
import { Asserts } from 'ts/util/asserts';
import { Word } from 'ts/constant/word';
import { LuckUtil } from 'ts/util/luck-util';
import { NameScore, ScoreUtil } from 'ts/util/score-util';

/** 五格 */
export interface NameGrid {
    name: string;
    description: string;
    /** 實際筆劃 */
    total: number;
    /** 五行 */
    type: string;
    fortune: NameNumFortune;
}

export interface NameResult {
    /** 天、人、地、外、總 */
    grids: NameGrid[];
    /** 三才 */
    three: NameFortune;
    /** 總分 */
    score: NameScore;
    /** 基礎運 */
    basic: NameFortuneOther;
    /** 成功運 */
    success: NameFortuneOther;
    /** 社交運 */
    sociality: NameFortuneOther;
    /** 健康提醒 */
    sick: NameFortuneSick;
}

interface INameFortunesMap {
    [key: string]: NameFortune;
}
interface INameNumFortunesMap {
    [key: string]: NameNumFortune;
}

interface INameFortuneOtherMap {
    [key: string]: NameFortuneOther;
}

interface INameFortuneSickMap {
    [key: string]: NameFortuneSick;
}

export const NameFortunesMap: INameFortunesMap = {};
export const FirstTypeFortunes = {};

export const NameNumFortunesMap: INameNumFortunesMap = {};

export const NameFortuneBasicsMap: INameFortuneOtherMap = {};
export const NameFortuneSuccessMap: INameFortuneOtherMap = {};
export const NameFortuneSocialityMap: INameFortuneOtherMap = {};
export const NameFortuneSickMap: INameFortuneSickMap = {};

NameFortunes.forEach(f => {
    let array;
    if (!(array = FirstTypeFortunes[f.type[0]])) {
        array = (FirstTypeFortunes[f.type[0]] = []);
    }
    array.push(f);
    NameFortunesMap[f.type] = f;
});

NameNumFortunes.forEach(f => {
    NameNumFortunesMap[f.num] = f;
});

NameFortuneBasics.forEach(f => {
    NameFortuneBasicsMap[f.type] = f;
});
NameFortuneSuccess.forEach(f => {
    NameFortuneSuccessMap[f.type] = f;
});
NameFortuneSociality.forEach(f => {
    NameFortuneSocialityMap[f.type] = f;
});
NameSicks.forEach(f => {
    NameFortuneSickMap[f.type] = f;
});
export const NumTypes = ['水', '木', '木', '火', '火', '土', '土', '金', '金', '水'];
export const TypeNums = {
    '水': [0, 9]
    , '木': [1, 2]
    , '火': [3, 4]
    , '土': [5, 6]
    , '金': [7, 8]
};

export class NameFortuneService {
    public static findAll(formData, callback: IAjaxManagerResultCallback<NameFortune[]>) {
        SortUtil.sort(formData.sort, NameFortunes);
        callback({ success: true, data: NameFortunes });
    }

    /**
     * 天格可用的三才配置，吉的排前面
     * @param num 天格筆劃
     */
    public static findByNum(num: number, callback: IAjaxManagerResultCallback<NameFortune[]>) {
        Asserts.notNull(num, 'num' + Asserts.NotNullMessage);
        let data = FirstTypeFortunes[NumTypes[num % 10]].slice().sort((a, b) => LuckUtil.compare(a.luck, b.luck));
        callback({ success: true, data: data });
    }

    /**
     * 取得數理吉凶，超過 81 時扣除 80 循環
     * @param num
     */
    public static getNumFortune(num: number): NameNumFortune {
        return NameNumFortunesMap[num > 81 ? (num - 1) % 80 + 1 : num];
    }

    /**
     * 筆劃的五行，由個位數決定
     */
    public static getNumType(num: number): string {
        return NumTypes[num % 10];
    }

    public static isLuckNum(num: number): boolean {
        return NameFortuneService.getNumFortune(num).luck != '凶';
    }

    /**
     * 天格筆劃，單姓需加 1
     * @param lastName 姓
     */
    public static getSkyNum(lastName: Word[]): number {
        return lastName.length > 1 ? lastName[0].num + lastName[1].num : lastName[0].num + 1;
    }

    /**
     * 計算五格與三才
     * @param lastName 姓，一或兩個字
     * @param firstName 名，一或兩個字
     */
    public static calculate(lastName: Word[], firstName: Word[]): NameResult {
        let last = lastName[lastName.length - 1].num;
        let first = firstName[0].num;
        let end = firstName.length > 1 ? firstName[1].num : 1;
        let sum = 0;
        lastName.concat(firstName).forEach(w => sum += w.num);

        let grids = [
            NameFortuneService.buildGrid('天格', '祖先、長輩的影響', NameFortuneService.getSkyNum(lastName))
            , NameFortuneService.buildGrid('人格', '主運，影響一生', last + first)
            , NameFortuneService.buildGrid('地格', '前運，青少年時期', first + end)
            , NameFortuneService.buildGrid('外格', '人際與外在環境', end + (lastName.length > 1 ? lastName[0].num : 1))
            , NameFortuneService.buildGrid('總格', '後運，中晚年', sum)
        ];
        let sky = grids[0].type, person = grids[1].type, land = grids[2].type, outside = grids[3].type;
        let three = NameFortunesMap[sky + person + land];
        return {
            grids: grids
            , three: three
            , score: ScoreUtil.calculate({
                '人格': grids[1].fortune.luck
                , '地格': grids[2].fortune.luck
                , '外格': grids[3].fortune.luck
                , '總格': grids[4].fortune.luck
                , '三才': three.luck
            })
            , basic: NameFortuneBasicsMap[person + land]
            , success: NameFortuneSuccessMap[sky + person]
            , sociality: NameFortuneSocialityMap[person + outside]
            , sick: NameFortuneSickMap[sky + person + land]
        };
    }

    /**
     * 名的第二個字可用筆劃，地格、外格、總格皆不為凶
     * @param lastName 姓
     * @param firstNum 名第一個字的筆劃
     * @param three 三才配置
     */
    public static getSecondNums(lastName: Word[], firstNum: number, three: string): number[] {
        let result = [];
        let outside = lastName.length > 1 ? lastName[0].num : 1;
        let sum = firstNum;
        lastName.forEach(w => sum += w.num);
        for (let i = 1; i <= 30; i++) {
            if (NumTypes[(firstNum + i) % 10] == three[2]
                && NameFortuneService.isLuckNum(firstNum + i)
                && NameFortuneService.isLuckNum(outside + i)
                && NameFortuneService.isLuckNum(sum + i)) {
                result.push(i);
            }
        }
        return result;
    }

    /**
     * 名的第一個字可用筆劃，人格不為凶，且第二個字有筆劃可以搭配
     * @param lastName 姓
     * @param three 三才配置
     */
    public static getFirstNums(lastName: Word[], three: string): number[] {
        let result = [];
        let last = lastName[lastName.length - 1].num;
        for (let i = 1; i <= 33; i++) {
            if (NumTypes[(last + i) % 10] == three[1]
                && NameFortuneService.isLuckNum(last + i)
                && NameFortuneService.getSecondNums(lastName, i, three).length > 0) {
                result.push(i);
            }
        }
        return result;
    }

    private static buildGrid(name: string, description: string, total: number): NameGrid {
        return {
            name: name
            , description: description
            , total: total
            , type: NameFortuneService.getNumType(total)
            , fortune: NameFortuneService.getNumFortune(total)
        };
    }
}
