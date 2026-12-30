import { Cache } from '@cui/core';
import { BirthResult, BirthService } from './birth-service';

/**
 * 使用者輸入的生日，各頁面共用。只保留到關閉分頁為止
 */
export class BirthStore {
    @Cache.session('Birth', '')
    public static date: string;
    @Cache.session('Birth', '')
    public static time: string;
    /** 不知道出生時間 */
    @Cache.session('Birth', false)
    public static unknown: boolean;
    /** 扣除時鐘撥快的 1 小時 */
    @Cache.session('Birth', true)
    public static fast: boolean;

    /** 出生當天台灣的時鐘是否撥快 1 小時 */
    public static get isFast(): boolean {
        return !BirthStore.unknown && BirthService.isFast(BirthStore.date);
    }

    public static get dateError(): string {
        return BirthService.validate(BirthStore.date);
    }

    public static get timeError(): string {
        return BirthStore.unknown || BirthStore.time ? '' : '請輸入出生時間，或勾選「不知道出生時間」';
    }

    /** 輸入內容的識別，用來判斷生日是否改過 */
    public static get key(): string {
        return [BirthStore.date, BirthStore.unknown ? '' : BirthStore.time, BirthStore.isFast && BirthStore.fast].join('|');
    }

    /**
     * 計算八字，輸入不完整則回傳 undefined
     */
    public static calculate(): BirthResult {
        if (BirthStore.dateError || BirthStore.timeError) {
            return undefined;
        }
        return BirthService.calculate({
            date: BirthStore.date
            , time: BirthStore.unknown ? '' : BirthStore.time.substring(0, 5)
            , fast: BirthStore.isFast && BirthStore.fast
        });
    }
}
