import { NameFortuneService } from './name-fortune-service';
import { WordHome } from 'ts/constant/word';

describe('NameFortuneService', () => {
  const words = (text: string) => Array.from(text).map(c => WordHome.words.find(w => w.word == c));

  it('依康熙筆劃計算五格', () => {
    const result = NameFortuneService.calculate(words('陳'), words('怡君'));
    expect(result.grids.map(grid => grid.total)).toEqual([17, 25, 16, 8, 32]);
  });

  it('依各項吉凶計算總分與等級', () => {
    const score = (last: string, first: string) => {
      const result = NameFortuneService.calculate(words(last), words(first)).score;
      return [result.total, result.level.name];
    };
    expect(score('陳', '怡君')).toEqual([91, '優']);
    expect(score('林', '志明')).toEqual([75.5, '良']);
    expect(score('王', '小華')).toEqual([95.5, '優']);
  });
});
