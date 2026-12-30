import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef } from '@angular/core';
import { Async, Cache, Delay } from '@cui/core';
import { NameFortune } from 'ts/data/entity/entity';
import { NameFortuneService, NameResult } from 'ts/service/name-fortune-service';
import { WordService } from 'ts/service/word-service';
import { FiveTypeWords, Word, WordHome } from 'ts/constant/word';
import { LuckUtil } from 'ts/util/luck-util';

interface ThreeOption {
  fortune: NameFortune;
  /** 第一個字可用筆劃 */
  nums: number[];
}

interface NumGroup {
  num: number;
  words: FiveTypeWords;
}

/** 選字步驟 */
enum Step {
  Three = 1
  , First
  , Second
  , Done
}

@Component({
  standalone: false,
  selector: 'app-name-find',
  templateUrl: './name-find.component.html',
  styleUrls: ['./name-find.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NameFindComponent {
  public Step = Step;
  public fiveType = ['木', '火', '土', '金', '水', '?'];

  @Cache.local('NameFind', '吳')
  public startName: string;
  @Cache.local('NameFind', false)
  public showRare: boolean;
  /** 顯示吉以外的三才配置 */
  @Cache.local('NameFind', false)
  public showAll: boolean;

  public error = '';
  public step = Step.Three;
  public startNameWords: Word[] = [];
  public options: ThreeOption[] = [];
  public current: ThreeOption;
  public firstGroups: NumGroup[] = [];
  public secondGroups: NumGroup[] = [];
  public firstWord: Word;
  public secondWord: Word;
  public result: NameResult;

  constructor(private cdf: ChangeDetectorRef, private elementRef: ElementRef) {
    this.findFortunes();
  }

  @Delay(400)
  public delayFindFortunes() {
    this.findFortunes();
    this.cdf.markForCheck();
  }

  /**
   * 搜尋三才配置
   */
  public findFortunes() {
    let parsed = WordService.parse(this.startName);
    this.options = [];
    this.startNameWords = [];
    this.error = '';
    this.selectThree(undefined);
    if (parsed.missing.length > 0) {
      this.error = WordService.missingMessage(parsed.missing);
      return;
    }
    if (parsed.words.length > 2) {
      this.error = '姓最多兩個字';
      return;
    }
    if (parsed.words.length == 0) {
      return;
    }
    this.startNameWords = parsed.words;
    NameFortuneService.findByNum(NameFortuneService.getSkyNum(parsed.words), (result) => {
      this.options = result.data.map(f => {
        return { fortune: f, nums: NameFortuneService.getFirstNums(parsed.words, f.type) };
      });
    });
  }

  /**
   * 顯示的三才配置，預設只留下吉且有筆劃可以搭配的
   */
  public get visibleOptions(): ThreeOption[] {
    return this.showAll ? this.options : this.options.filter(o => o.nums.length > 0 && LuckUtil.level(o.fortune.luck) == 'good');
  }

  /**
   * 選取三才配置
   */
  public selectThree(option: ThreeOption) {
    this.current = option;
    this.firstWord = undefined;
    this.secondWord = undefined;
    this.secondGroups = [];
    this.result = undefined;
    this.firstGroups = option ? this.buildGroups(option.nums) : [];
    this.goTo(option ? Step.First : Step.Three);
  }

  public selectFirst(word: Word) {
    this.firstWord = word;
    this.secondWord = undefined;
    this.result = undefined;
    this.secondGroups = this.buildGroups(NameFortuneService.getSecondNums(this.startNameWords, word.num, this.current.fortune.type));
    this.goTo(Step.Second);
  }

  public selectSecond(word: Word) {
    this.secondWord = word;
    this.result = NameFortuneService.calculate(this.startNameWords, [this.firstWord, word]);
    this.goTo(Step.Done);
  }

  /**
   * 切換步驟，並捲動到最上方讓使用者看到下一步
   */
  public goTo(step: Step) {
    this.step = step;
    if (step != Step.Three || this.current) {
      this.scrollToStep();
    }
  }

  public trackGroup(index: number, group: NumGroup) {
    return group.num;
  }

  @Async(0)
  private scrollToStep() {
    let element = this.elementRef.nativeElement.querySelector('.steps') as HTMLElement;
    if (element && element.getBoundingClientRect().top < 0) {
      element.scrollIntoView();
    }
  }

  private buildGroups(nums: number[]): NumGroup[] {
    return nums.map(num => {
      return { num: num, words: WordHome.getByNum(num) };
    }).filter(g => this.fiveType.some(type => g.words[type].length > 0));
  }
}
