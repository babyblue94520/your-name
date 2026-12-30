import floor from 'lodash/floor';
import round from 'lodash/round';

export abstract class MoneyUtil {
    /**
     * 金額格式 無條件捨去
     * @param value
     * @param n 小數位
     */
    public static floorFormat(value: any, n: number = 2): string {
        if (isNaN(value)) { return value; }
        return MoneyUtil.format(floor(value, isNaN(n) ? 2 : n).toFixed(n));
    }

    /**
     * 金額格式 四捨五入
     * @param value
     * @param n 小數位
     */
    public static roundFormat(value: any, n: number = 2): string {
        if (isNaN(value)) { return value; }
        return MoneyUtil.format(round(value, isNaN(n) ? 2 : n).toFixed(n));
    }

    /**
     * 金額格式
     * @param value
     * @param n
     */
    public static format(value: any, n?: number): string {
        if (isNaN(value)) { return value; }
        n = isNaN(n) ? 2 : n;
        value = Number(value).toFixed(n);
        return String(value).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
    }
}
