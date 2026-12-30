import { ScoreUtil } from './score-util';
import { NameFortunes, NameNumFortunes } from 'ts/data/word/name-fortunes';

describe('ScoreUtil', () => {
  const lucks = (person: string, three: string, total: string, land: string, outside: string) =>
    ({ '人格': person, '三才': three, '總格': total, '地格': land, '外格': outside });

  it('比重合計 100', () => {
    expect(ScoreUtil.weights.reduce((sum, w) => sum + w.weight, 0)).toBe(100);
  });

  it('數理與三才的每一種吉凶都有分數', () => {
    NameNumFortunes.forEach(f => expect(ScoreUtil.getPoint(f.luck)).toBeGreaterThan(0));
    NameFortunes.forEach(f => expect(ScoreUtil.getPoint(f.luck)).toBeGreaterThan(0));
  });

  it('全吉為 100 分，全凶為 30 分', () => {
    const best = ScoreUtil.calculate(lucks('吉', '吉', '吉', '吉', '吉'));
    const worst = ScoreUtil.calculate(lucks('凶', '凶', '凶', '凶', '凶'));
    expect([best.total, best.level.name]).toEqual([100, '優']);
    expect([worst.total, worst.level.name]).toEqual([30, '較弱']);
  });

  it('人格、三才、總格、地格任一為凶就不會是優', () => {
    for (let i = 0; i < 4; i++) {
      const values = ['吉', '吉', '吉', '吉', '吉'];
      values[i] = '凶';
      const score = ScoreUtil.calculate(lucks(values[0], values[1], values[2], values[3], values[4]));
      expect(score.level.name).not.toBe('優');
    }
  });
});
