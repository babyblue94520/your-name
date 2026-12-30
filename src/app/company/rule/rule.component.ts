import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BasicComponent } from 'app/basic-component';
import { CompanyFortuneService } from 'ts/service/company-fortune-service';
import { WordService } from 'ts/service/word-service';
import { Word } from 'ts/constant/word';
import { LuckUtil } from 'ts/util/luck-util';

interface Suffix {
  name: string;
  total: number;
}

interface LuckRow {
  type: string;
  /** 主運為吉的筆劃 */
  nums: number[];
  /** 加上各種公司行號後仍為吉的筆劃，順序同 suffixes */
  suffixNums: number[][];
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-rule',
  templateUrl: './rule.component.html',
  styleUrls: ['./rule.component.scss']
})
export class RuleComponent extends BasicComponent {
  public suffixes: Suffix[] = ['有限公司', '股份有限公司'].map(name => {
    return { name: name, total: this.sum(WordService.parse(name).words) };
  });
  /** 吉的筆劃，依五行分組 */
  public rows: LuckRow[];
  /** 主運與所有公司行號的總運勢都是吉的筆劃 */
  public bestNums: number[];
  /** 示範的名稱 */
  public example = WordService.parse('安順').words;
  public exampleTotal = this.sum(this.example);

  constructor() {
    super();
    // 超過 80 劃會從 1 開始循環
    let nums = Array.from({ length: 80 }, (v, i) => i + 1).filter(num => this.isLuck(num));
    this.rows = ['木', '火', '土', '金', '水'].map(type => {
      let typeNums = nums.filter(num => this.fortune(num).type == type);
      return {
        type: type
        , nums: typeNums
        , suffixNums: this.suffixes.map(s => typeNums.filter(num => this.isLuck(num + s.total)))
      };
    });
    this.bestNums = nums.filter(num => this.suffixes.every(s => this.isLuck(num + s.total)));
  }

  public fortune(num: number) {
    return CompanyFortuneService.getFortuneByNum(num);
  }

  private isLuck(num: number): boolean {
    return LuckUtil.level(this.fortune(num).luck) == 'good';
  }

  private sum(words: Word[]): number {
    return words.reduce((total, word) => total + word.num, 0);
  }
}
