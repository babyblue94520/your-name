import { BirthService } from './birth-service';
import { BoneDays, BoneFortunes, BoneHours, BoneMonths, BoneYears } from 'ts/data/word/bone-fortunes';

describe('BirthService', () => {
  const pillars = (date: string, time: string, fast = false) =>
    BirthService.calculate({ date, time, fast }).pillars.map(p => p.stem + p.branch).join(' ');

  it('四柱', () => {
    expect(pillars('1949-10-01', '15:00')).toBe('己丑 癸酉 甲子 壬申');
    expect(pillars('2000-01-01', '12:00')).toBe('己卯 丙子 戊午 戊午');
  });

  it('年柱與月柱以立春交節時刻為界', () => {
    // 2024 年立春為 2 月 4 日 16:27
    expect(pillars('2024-02-04', '16:20')).toBe('癸卯 乙丑 戊戌 庚申');
    expect(pillars('2024-02-04', '16:35')).toBe('甲辰 丙寅 戊戌 庚申');
  });

  it('晚上 11 點後算隔天，時柱用隔天的日干', () => {
    expect(pillars('2000-01-01', '22:59')).toBe('己卯 丙子 戊午 癸亥');
    expect(pillars('2000-01-01', '23:00')).toBe('己卯 丙子 己未 甲子');
    expect(pillars('2000-01-02', '00:30')).toBe('己卯 丙子 己未 甲子');
  });

  it('農曆與閏月', () => {
    const lunar = (date: string) => BirthService.calculate({ date, time: '12:00' }).lunarText;
    expect(lunar('2000-02-05')).toBe('庚辰年正月初一');
    expect(lunar('2023-03-25')).toBe('癸卯年閏二月初四');
    expect(lunar('2033-12-25')).toBe('癸丑年閏十一月初四');
    expect(lunar('1901-01-01')).toBe('庚子年十一月十一');
    expect(lunar('2100-12-31')).toBe('庚申年十二月初一');
  });

  it('統計八個字的五行', () => {
    // 己丑 癸酉 甲子 壬申
    const result = BirthService.calculate({ date: '1949-10-01', time: '15:00' });
    expect(result.counts.map(c => c.type + c.count).join(' ')).toBe('木1 火0 土2 金2 水3');
    expect(result.missing).toEqual(['火']);
  });

  it('骨重為農曆年月日時相加', () => {
    // 己卯年十一月廿五 午時：19 + 9 + 15 + 10
    const bone = BirthService.calculate({ date: '2000-01-01', time: '12:00' }).bone;
    expect(bone.items.map(i => i.weight)).toEqual([19, 9, 15, 10]);
    expect([bone.total, bone.fortune.weight]).toEqual([53, 53]);
    expect(BirthService.formatWeight(53)).toBe('5 兩 3 錢');
    expect(BirthService.formatWeight(40)).toBe('4 兩');
    expect(BirthService.formatWeight(5)).toBe('5 錢');
  });

  it('骨重的每一種總和都有說明', () => {
    expect([BoneYears.length, BoneMonths.length, BoneDays.length, BoneHours.length]).toEqual([60, 12, 30, 12]);
    const totals = new Set<number>();
    BoneYears.forEach(y => BoneMonths.forEach(m => BoneDays.forEach(d => BoneHours.forEach(h => totals.add(y + m + d + h)))));
    totals.forEach(total => expect(BoneFortunes.some(f => f.weight == total)).toBe(true));
  });

  it('不知道時間時沒有時柱與骨重', () => {
    const result = BirthService.calculate({ date: '2000-01-01', time: '' });
    expect([result.pillars.length, result.bone]).toEqual([3, undefined]);
  });

  it('時鐘撥快期間扣除 1 小時', () => {
    expect(BirthService.isFast('1955-07-01')).toBe(true);
    expect(BirthService.isFast('1980-07-01')).toBe(false);
    expect(pillars('1955-07-01', '09:30', true)).toBe(pillars('1955-07-01', '08:30'));
  });
});
