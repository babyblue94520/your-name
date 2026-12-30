export type LuckLevel = 'good' | 'normal' | 'bad';

export abstract class LuckUtil {
    private static order = { good: 0, normal: 1, bad: 2 };

    /**
     * 吉凶等級，吉凶參半、半吉、平等歸類為 normal
     * @param luck
     */
    public static level(luck: string): LuckLevel {
        if (luck == '吉' || luck == '大吉') {
            return 'good';
        }
        if (luck == '凶' || luck == '中凶' || luck == '凶多吉少' || luck == '凶帶吉') {
            return 'bad';
        }
        return 'normal';
    }

    /**
     * 吉的排前面
     */
    public static compare(a: string, b: string): number {
        return LuckUtil.order[LuckUtil.level(a)] - LuckUtil.order[LuckUtil.level(b)];
    }
}
