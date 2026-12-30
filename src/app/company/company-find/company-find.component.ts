import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef } from '@angular/core';
import { Async, Cache, Delay } from '@cui/core';
import { CompanyFortune } from 'ts/data/entity/entity';
import { CompanyFortuneService } from 'ts/service/company-fortune-service';
import { FiveTypeWords, Word, WordHome } from 'ts/constant/word';

interface Form {
  total: number;
  count: number;
}

interface Selection {
  total: number;
  /** 筆劃組合，以逗號分隔 */
  group: string;
  name: string;
  step: number;
}

@Component({
  standalone: false,
  selector: 'app-company-find',
  templateUrl: './company-find.component.html',
  styleUrls: ['./company-find.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CompanyFindComponent {
  private static readonly maxTotal = 100;
  public fiveType = ['木', '火', '土', '金', '水'];
  public counts = [1, 2, 3, 4];

  @Cache.session('CompanyFind', {
    total: 29,
    count: 2
  })
  public form: Form;
  @Cache.session('CompanyFind', false)
  public showRare: boolean;

  /** 目前的選擇，切換頁面後用來還原 */
  @Cache.session('CompanyFind', { total: 0, group: '', name: '', step: -1 })
  private selection: Selection;

  public error = '';
  public fortune: CompanyFortune;
  /** 目前筆劃不是吉時，建議改用的筆劃 */
  public luckNums: number[] = [];
  public numGroups: number[][] = [];
  public currentGroup: number[];
  /** 已選的字 */
  public name: Word[] = [];
  /** 目前要選第幾個字，-1 為選擇筆劃組合 */
  public step = -1;

  constructor(private cdf: ChangeDetectorRef, private elementRef: ElementRef) {
    let selection = this.selection;
    this.findNumGroup();
    this.restore(selection);
  }

  @Delay(400)
  public delayFindNumGroup() {
    this.findNumGroup();
    this.cdf.markForCheck();
  }

  /**
   * 找出筆劃字數組合陣列
   */
  public findNumGroup() {
    let total = Number(this.form.total);
    let count = Number(this.form.count);
    this.currentGroup = undefined;
    this.name = [];
    this.step = -1;
    this.numGroups = [];
    this.saveSelection();
    this.fortune = undefined;
    this.luckNums = [];
    this.error = '';
    if (!(total >= 1 && total <= CompanyFindComponent.maxTotal) || total % 1 != 0) {
      this.error = '請輸入 1 到 ' + CompanyFindComponent.maxTotal + ' 的整數';
      return;
    }
    this.fortune = CompanyFortuneService.getFortuneByNum(total);
    this.luckNums = CompanyFortuneService.getNearLuckNums(total, CompanyFindComponent.maxTotal);
    this.numGroups = CompanyFortuneService.getNumGroup(total, count)
      .filter(group => group.every(num => this.fiveType.some(type => WordHome.getByNum(num)[type].length > 0)));
  }

  /**
   * 改用建議的筆劃
   */
  public changeTotal(num: number) {
    this.form.total = num;
    this.findNumGroup();
  }

  /**
   * 選擇筆劃字數組合
   */
  public selectGroup(group: number[]) {
    this.currentGroup = group;
    this.name = [];
    this.goTo(0);
  }

  /**
   * 選擇文字，後面已選的字會清除
   */
  public selectWord(word: Word) {
    this.name = this.name.slice(0, this.step).concat(word);
    this.goTo(this.step + 1);
  }

  public goTo(step: number) {
    this.step = step;
    this.saveSelection();
    this.scrollToStep();
  }

  /** 前一個字相生的五行，第一個字不限制 */
  public get types(): string[] {
    return this.step > 0 ? [CompanyFortuneService.getNextType(this.name[this.step - 1].type)] : this.fiveType;
  }

  public get words(): FiveTypeWords {
    return WordHome.getByNum(this.currentGroup[this.step]);
  }

  public get prefix(): string {
    return this.name.slice(0, Math.max(this.step, 0)).map(w => w.word).join('');
  }

  public get done(): boolean {
    return !!this.currentGroup && this.step == this.currentGroup.length;
  }

  private saveSelection() {
    this.selection = {
      total: Number(this.form.total)
      , group: this.currentGroup ? this.currentGroup.join(',') : ''
      , name: this.name.map(w => w.word).join('')
      , step: this.step
    };
  }

  /**
   * 還原先前的選擇，已經不能選的部分就停在那一步
   */
  private restore(selection: Selection) {
    let group = this.numGroups.find(g => g.join(',') == selection.group);
    if (selection.total != Number(this.form.total) || !group) {
      return;
    }
    this.selectGroup(group);
    for (let text of Array.from(selection.name)) {
      let word = WordHome.wordMap[text];
      if (this.done || !word || !this.types.includes(word.type) || !this.words[word.type].includes(word)) {
        break;
      }
      this.selectWord(word);
    }
    if (selection.step < this.step) {
      this.goTo(selection.step);
    }
  }

  @Async(0)
  private scrollToStep() {
    let element = this.elementRef.nativeElement.querySelector('.steps') as HTMLElement;
    if (element && element.getBoundingClientRect().top < 0) {
      element.scrollIntoView();
    }
  }
}
