import { BoneDays, BoneFortune, BoneFortunes, BoneHours, BoneMonths, BoneYears } from 'ts/data/word/bone-fortunes';
import { LunarDate, LunarUtil } from 'ts/util/lunar-util';
import { SolarUtil } from 'ts/util/solar-util';

const STEMS = '甲乙丙丁戊己庚辛壬癸';
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
const STEM_TYPES = '木木火火土土金金水水';
const BRANCH_TYPES = '水土木木土火火土金金土水';
const TYPES = ['木', '火', '土', '金', '水'];

const HOUR = 3600000;
const DAY = 24 * HOUR;

/** 台灣時鐘比東八區標準時間快 1 小時的期間（含首尾），取自 IANA 時區資料 */
const FAST_PERIODS = [
    ['1937-10-01', '1945-09-20'], ['1946-05-15', '1946-09-30'], ['1947-04-15', '1947-10-31']
    , ['1948-05-01', '1948-09-30'], ['1949-05-01', '1949-09-30'], ['1950-05-01', '1950-09-30']
    , ['1951-05-01', '1951-09-30'], ['1952-03-01', '1952-10-31'], ['1953-04-01', '1953-10-31']
    , ['1954-04-01', '1954-10-31'], ['1955-04-01', '1955-09-30'], ['1956-04-01', '1956-09-30']
    , ['1957-04-01', '1957-09-30'], ['1958-04-01', '1958-09-30'], ['1959-04-01', '1959-09-30']
    , ['1960-06-01', '1960-09-30'], ['1961-06-01', '1961-09-30'], ['1974-04-01', '1974-09-30']
    , ['1975-04-01', '1975-09-30'], ['1979-07-01', '1979-09-30']
];

export interface BirthForm {
    /** yyyy-MM-dd */
    date: string;
    /** HH:mm，不知道時間為空字串 */
    time: string;
    /** 時鐘撥快 1 小時，計算時需要扣除 */
    fast?: boolean;
}

export interface Pillar {
    name: string;
    stem: string;
    stemType: string;
    branch: string;
    branchType: string;
}

export interface BoneItem {
    name: string;
    value: string;
    weight: number;
}

export interface BoneResult {
    total: number;
    items: BoneItem[];
    fortune: BoneFortune;
}

export interface BirthResult {
    lunar: LunarDate;
    lunarText: string;
    /** 年、月、日、時柱，不知道時間則沒有時柱 */
    pillars: Pillar[];
    counts: { type: string, count: number }[];
    /** 沒有出現的五行 */
    missing: string[];
    /** 骨重，不知道時間則無法計算 */
    bone: BoneResult;
    /** 需要留意的情況 */
    notes: string[];
}

/**
 * 生辰八字與稱骨
 */
export class BirthService {
    public static readonly minDate = '1901-01-01';
    public static readonly maxDate = '2100-12-31';

    /**
     * 這一天台灣的時鐘是否撥快 1 小時
     */
    public static isFast(date: string): boolean {
        return FAST_PERIODS.some(([start, end]) => date >= start && date <= end);
    }

    /**
     * 檢查輸入，沒有問題則回傳空字串
     */
    public static validate(date: string): string {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
            return '請輸入完整的出生日期';
        }
        if (date < BirthService.minDate || date > BirthService.maxDate) {
            return '只能計算 1901 到 2100 年';
        }
        return '';
    }

    /**
     * 年柱以立春、月柱以節為界，晚上 11 點起算隔天
     */
    public static calculate(form: BirthForm): BirthResult {
        let hasTime = !!form.time;
        // 以 UTC 欄位存放東八區的時間，避免受使用者時區影響
        let local = Date.parse(form.date + 'T' + (form.time || '12:00') + ':00Z') - (hasTime && form.fast ? HOUR : 0);
        let hour = new Date(local).getUTCHours();
        // 晚上 11 點後為隔天的子時
        let days = Math.floor((local + HOUR) / DAY);
        let hourBranch = Math.floor((hour + 1) / 2) % 12;

        let year = BirthService.getYear(local);
        let yearIndex = BirthService.getYearIndex(year);
        let month = BirthService.getMonth(local);
        let dayIndex = (days + 2440588 + 49) % 60;
        let pillars = [
            BirthService.buildPillar('年柱', yearIndex % 10, yearIndex % 12)
            // 甲己之年丙作首
            , BirthService.buildPillar('月柱', (yearIndex % 5 * 2 + 2 + month) % 10, (month + 2) % 12)
            , BirthService.buildPillar('日柱', dayIndex % 10, dayIndex % 12)
        ];
        if (hasTime) {
            // 甲己還加甲
            pillars.push(BirthService.buildPillar('時柱', (dayIndex % 5 * 2 + hourBranch) % 10, hourBranch));
        }

        let counts = TYPES.map(type => {
            let count = pillars.reduce((sum, p) => sum + (p.stemType == type ? 1 : 0) + (p.branchType == type ? 1 : 0), 0);
            return { type: type, count: count };
        });
        let lunar = LunarUtil.fromDays(days);
        let lunarYearIndex = BirthService.getYearIndex(lunar.year);
        let lunarYearName = STEMS[lunarYearIndex % 10] + BRANCHES[lunarYearIndex % 12];
        return {
            lunar: lunar
            , lunarText: lunarYearName + '年' + LunarUtil.format(lunar)
            , pillars: pillars
            , counts: counts
            , missing: counts.filter(c => c.count == 0).map(c => c.type)
            , bone: hasTime ? BirthService.weigh(lunar, lunarYearIndex, lunarYearName, hourBranch) : undefined
            , notes: BirthService.buildNotes(local, hasTime, hour, year, lunar)
        };
    }

    /**
     * 重量文字，例如 42 為「4 兩 2 錢」
     */
    public static formatWeight(weight: number): string {
        let tael = Math.floor(weight / 10);
        let mace = weight % 10;
        return [tael ? tael + ' 兩' : '', mace ? mace + ' 錢' : ''].filter(v => v).join(' ');
    }

    private static weigh(lunar: LunarDate, yearIndex: number, yearName: string, hourBranch: number): BoneResult {
        let items = [
            { name: '年', value: yearName, weight: BoneYears[yearIndex] }
            , { name: '月', value: LunarUtil.format(lunar).split('月')[0] + '月', weight: BoneMonths[lunar.month - 1] }
            , { name: '日', value: LunarUtil.format(lunar).split('月')[1], weight: BoneDays[lunar.day - 1] }
            , { name: '時', value: BRANCHES[hourBranch] + '時', weight: BoneHours[hourBranch] }
        ];
        let total = items.reduce((sum, item) => sum + item.weight, 0);
        return { total: total, items: items, fortune: BoneFortunes.find(f => f.weight == total) };
    }

    private static buildNotes(local: number, hasTime: boolean, hour: number, year: number, lunar: LunarDate): string[] {
        let notes = [];
        let start = hasTime ? local - 20 * 60000 : Math.floor(local / DAY) * DAY;
        let end = hasTime ? local + 20 * 60000 : start + DAY - 1;
        if (BirthService.getMonth(start) != BirthService.getMonth(end)) {
            notes.push(hasTime
                ? '出生時間很接近節氣交接，差幾分鐘月柱就可能不同，請確認出生時間。'
                : '出生當天剛好交節，月柱要有出生時間才能確定。這裡以中午計算。');
        }
        if (hour == 23 && hasTime) {
            notes.push('晚上 11 點後以隔天計算。有些流派到半夜 12 點才換日，日柱會不同。');
        }
        if (year != lunar.year && hasTime) {
            notes.push('八字的年柱從立春起算，骨重依農曆年計算，所以兩者的年不同。');
        }
        if (lunar.leap && hasTime) {
            notes.push('閏月的骨重與本月相同。');
        }
        return notes;
    }

    /** 八字的年，立春前算前一年 */
    private static getYear(local: number): number {
        let date = new Date(local);
        let month = date.getUTCMonth();
        let before = month == 0 || (month == 1 && BirthService.getLongitude(local) < 315);
        return date.getUTCFullYear() - (before ? 1 : 0);
    }

    /** 八字的月，0 為寅月（立春到驚蟄前） */
    private static getMonth(local: number): number {
        return Math.floor((BirthService.getLongitude(local) + 45) % 360 / 30);
    }

    private static getLongitude(local: number): number {
        return SolarUtil.getLongitude(local - 8 * HOUR);
    }

    /** 六十甲子的順序，0 為甲子 */
    private static getYearIndex(year: number): number {
        return (year - 4) % 60;
    }

    private static buildPillar(name: string, stem: number, branch: number): Pillar {
        return {
            name: name
            , stem: STEMS[stem]
            , stemType: STEM_TYPES[stem]
            , branch: BRANCHES[branch]
            , branchType: BRANCH_TYPES[branch]
        };
    }
}
