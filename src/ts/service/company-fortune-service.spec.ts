import { CompanyFortuneService } from './company-fortune-service';
import { LuckUtil } from 'ts/util/luck-util';

describe('CompanyFortuneService', () => {
  const level = (num: number) => LuckUtil.level(CompanyFortuneService.getFortuneByNum(num).luck);

  it('筆劃不是吉時，建議前後最接近的吉數', () => {
    for (let total = 1; total <= 100; total++) {
      const nums = CompanyFortuneService.getNearLuckNums(total, 100);
      if (level(total) == 'good') {
        expect(nums).toEqual([]);
        continue;
      }
      expect(nums.length).toBeGreaterThan(0);
      expect(nums.every(num => num >= 1 && num <= 100 && level(num) == 'good')).toBe(true);
    }
  });
});
