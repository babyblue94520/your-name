import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef } from '@angular/core';
import { Async, Cache, Delay } from '@cui/core';
import { NameFortune } from 'ts/data/entity/entity';
import { NameFortuneService, NameResult } from 'ts/service/name-fortune-service';
import { WordService } from 'ts/service/word-service';
import { FiveTypeWords, Word, WordHome } from 'ts/constant/word';
import { LuckUtil } from 'ts/util/luck-util';
import { BirthResult } from 'ts/service/birth-service';
import { BirthStore } from 'ts/service/birth-store';

interface ThreeOption {
  fortune: NameFortune;
  /** 第一個字可用筆劃 */
  nums: number[];
}

interface NumGroup {
  num: number;
  words: FiveTypeWords;
}

interface Selection {
  startName: string;
  three: string;
  first: string;
  second: string;
  step: number;
}

/** 五行由哪些字補上 */
interface Supply {
  type: string;
  words: string;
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
  /** 可以選擇要補的五行 */
  public needTypes = ['木', '火', '土', '金', '水'];

  @Cache.local('NameFind', '吳')
  public startName: string;
  @Cache.local('NameFind', false)
  public showRare: boolean;
  /** 顯示吉以外的三才配置 */
  @Cache.local('NameFind', false)
  public showAll: boolean;

  /** 只顯示能補五行的字 */
  @Cache.local('NameFind', false)
  public onlyNeeds: boolean;
  /** 使用者選擇要補的五行，生日改變後失效 */
  @Cache.session('NameFind', { birth: '', types: '' })
  private customNeeds: { birth: string, types: string };

  /** 八字，沒有輸入生日則為 undefined */
  public birth: BirthResult;
  /** 要補的五行 */
  public needs: string[] = [];
  /** 姓名目前還沒補到的五行 */
  public remains: string[] = [];
  /** 選字時的五行順序，還沒補到的排前面 */
  public pickTypes = this.fiveType;

  /** 目前的選擇，切換頁面後用來還原 */
  @Cache.session('NameFind', { startName: '', three: '', first: '', second: '', step: 1 })
  private selection: Selection;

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
    let selection = this.selection;
    this.birth = BirthStore.calculate();
    this.needs = this.birth ? this.birth.missing : [];
    if (this.customNeeds.birth == BirthStore.key) {
      this.needs = this.needTypes.filter(type => this.customNeeds.types.includes(type));
    }
    this.findFortunes();
    this.restore(selection);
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
    this.refreshNeeds();
  }

  /**
   * 生日計算完成，預設補八字缺的五行
   */
  public changeBirth(birth: BirthResult) {
    this.birth = birth;
    this.needs = birth ? birth.missing : [];
    this.customNeeds = { birth: '', types: '' };
    this.refreshNeeds();
  }

  /**
   * 切換要補的五行
   */
  public toggleNeed(type: string) {
    this.needs = this.needTypes.filter(t => this.needs.includes(t) != (t == type));
    this.customNeeds = { birth: BirthStore.key, types: this.needs.join('') };
    this.refreshNeeds();
  }

  /**
   * 重新計算還沒補到的五行與選字順序
   */
  public refreshNeeds() {
    let words = this.countedWords;
    this.remains = this.needs.filter(type => !words.some(w => w.type == type));
    this.pickTypes = this.onlyNeeds && this.remains.length > 0
      ? this.remains
      : this.remains.concat(this.fiveType.filter(type => !this.remains.includes(type)));
  }

  /** 計入補五行的字。回到前面的步驟時不計入後面選過的字，重選才會看到完整的建議 */
  private get countedWords(): Word[] {
    return this.startNameWords.concat(
      this.step > Step.First && this.firstWord || []
      , this.step > Step.Second && this.secondWord || []
    );
  }

  /** 已經補到的五行 */
  public get supplies(): Supply[] {
    let words = this.countedWords;
    return this.needs.filter(type => !this.remains.includes(type)).map(type => {
      return { type: type, words: words.filter(w => w.type == type).map(w => w.word).join('、') };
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
    this.selection = {
      startName: this.startName
      , three: this.current ? this.current.fortune.type : ''
      , first: this.firstWord ? this.firstWord.word : ''
      , second: this.secondWord ? this.secondWord.word : ''
      , step: step
    };
    this.refreshNeeds();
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

  /**
   * 還原先前的選擇，已經不能選的部分就停在那一步
   */
  private restore(selection: Selection) {
    let option = this.options.find(o => o.fortune.type == selection.three && o.nums.length > 0);
    if (selection.startName != this.startName || !option) {
      return;
    }
    this.selectThree(option);
    let first = this.findWord(this.firstGroups, selection.first);
    if (first) {
      this.selectFirst(first);
      let second = this.findWord(this.secondGroups, selection.second);
      if (second) {
        this.selectSecond(second);
      }
    }
    if (selection.step < this.step) {
      this.goTo(selection.step);
    }
  }

  private findWord(groups: NumGroup[], text: string): Word {
    let word = WordHome.wordMap[text];
    return word && groups.some(g => g.num == word.num && g.words[word.type || '?'].includes(word)) ? word : undefined;
  }

  private buildGroups(nums: number[]): NumGroup[] {
    return nums.map(num => {
      return { num: num, words: WordHome.getByNum(num) };
    }).filter(g => this.fiveType.some(type => g.words[type].length > 0));
  }
}
