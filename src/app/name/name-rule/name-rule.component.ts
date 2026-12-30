import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BasicComponent } from 'app/basic-component';
import { NameFortuneService, NameFortunesMap } from 'ts/service/name-fortune-service';
import { WordService } from 'ts/service/word-service';
import { LuckUtil } from 'ts/util/luck-util';
import { ScoreUtil } from 'ts/util/score-util';

/**
 * 姓名學好名字規則，數字都由實際的算法產生
 */
@Component({
  standalone: false,
  selector: 'app-name-rule',
  templateUrl: './name-rule.component.html',
  styleUrls: ['./name-rule.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NameRuleComponent extends BasicComponent {
  /** 各項目占總分的比重 */
  public weights: { [name: string]: number } = {};
  /** 三才配置的總數與吉的數量 */
  public threeCount = Object.keys(NameFortunesMap).length;
  public threeLuckCount = Object.values(NameFortunesMap).filter(f => LuckUtil.level(f.luck) == 'good').length;
  /** 吉的筆劃，依五行分組 */
  public rows = ['木', '火', '土', '金', '水'].map(type => ({ type: type, good: [] as number[], normal: [] as number[] }));

  /** 示範的姓名 */
  public example = WordService.parse('李思妤').words;
  public result = NameFortuneService.calculate(this.example.slice(0, 1), this.example.slice(1));
  /** 示範姓名的五格算法，順序同 result.grids */
  public formulas: string[];

  constructor() {
    super();
    ScoreUtil.weights.forEach(w => this.weights[w.name] = w.weight);
    for (let num = 1; num <= 81; num++) {
      let grid = NameFortuneService.getNumFortune(num);
      let level = LuckUtil.level(grid.luck);
      if (level != 'bad') {
        this.rows.find(row => row.type == NameFortuneService.getNumType(num))[level].push(num);
      }
    }
    let [last, first, second] = this.example.map(w => w.word + ' ' + w.num);
    this.formulas = [last + '＋1', last + '＋' + first, first + '＋' + second, second + '＋1', last + '＋' + first + '＋' + second];
  }
}
