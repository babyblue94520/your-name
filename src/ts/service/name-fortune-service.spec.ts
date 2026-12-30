import { NameFortuneService } from './name-fortune-service';
import { WordHome } from 'ts/constant/word';

describe('NameFortuneService', () => {
  const words = (text: string) => Array.from(text).map(c => WordHome.words.find(w => w.word == c));

  it('依康熙筆劃計算五格', () => {
    const result = NameFortuneService.calculate(words('陳'), words('怡君'));
    expect(result.grids.map(grid => grid.total)).toEqual([17, 25, 16, 8, 32]);
  });
});
