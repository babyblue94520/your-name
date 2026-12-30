import { NameFortuneService } from './name-fortune-service';
import { WordHome } from 'ts/constant/word';
import { NameFortuneBasics, NameFortunes, NameFortuneSociality, NameFortuneSuccess, NameNumFortunes, NameSicks } from 'ts/data/word/name-fortunes';
import { CompanyFortunes } from 'ts/data/word/company-fortunes';

describe('NameFortuneService', () => {
  const words = (text: string) => Array.from(text).map(c => WordHome.words.find(w => w.word == c));

  it('依康熙筆劃計算五格', () => {
    const result = NameFortuneService.calculate(words('陳'), words('怡君'));
    expect(result.grids.map(grid => grid.total)).toEqual([17, 25, 16, 8, 32]);
  });

  it('運勢說明完整，沒有缺漏或重複', () => {
    const sizes = [NameFortunes, NameFortuneBasics, NameFortuneSuccess, NameFortuneSociality].map(list => new Set(list.map(f => f.type)).size);
    expect(sizes).toEqual([125, 25, 25, 25]);
    [NameNumFortunes, CompanyFortunes].forEach(list => {
      expect(list.map(f => f.num)).toEqual(Array.from({ length: 81 }, (v, i) => i + 1));
      expect(new Set(list.map(f => f.content)).size).toBe(81);
    });
    [NameFortunes, NameFortuneBasics, NameFortuneSuccess, NameFortuneSociality, NameNumFortunes, NameSicks].forEach(list =>
      list.forEach(f => expect(JSON.stringify(f)).not.toMatch(/undefined|:""/)));
  });

  it('公司 12、14 劃為凶，不會推薦', () => {
    expect([12, 14].map(num => CompanyFortunes[num - 1].luck)).toEqual(['凶', '凶']);
  });

  it('三才說明依五行的生剋產生', () => {
    const find = (type: string) => NameFortunes.find(f => f.type == type);
    expect(find('木火土').content).toContain('天格與人格木生火，人格與地格火生土。');
    expect(find('木金木').content).toContain('天格與人格金剋木，人格與地格金剋木。');
    expect(find('木木水').content).toContain('雖然沒有相剋');
    expect(NameSicks.find(f => f.type == '木土水').content.split('\n').length).toBe(2);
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
