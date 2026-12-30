import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Cache } from '@cui/core';
import { NameFortuneService, NameResult } from 'ts/service/name-fortune-service';
import { WordService } from 'ts/service/word-service';
import { Word } from 'ts/constant/word';

@Component({
  standalone: false,
  selector: 'app-name-fortune',
  templateUrl: './name-fortune.component.html',
  styleUrls: ['./name-fortune.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NameFortuneComponent {
  /** 姓 */
  @Cache.local('NameFortune', '')
  public firstName: string;
  /** 名 */
  @Cache.local('NameFortune', '')
  public lastName: string;

  public firstNameError = '';
  public lastNameError = '';
  public words: Word[] = [];
  public result: NameResult;

  constructor() {
    if (this.firstName && this.lastName) {
      this.submit();
    }
  }

  /**
   * 計算姓名運勢
   */
  public submit() {
    let first = WordService.parse(this.firstName);
    let last = WordService.parse(this.lastName);
    this.firstNameError = this.validate(first.words, first.missing, '姓');
    this.lastNameError = this.validate(last.words, last.missing, '名');
    if (this.firstNameError || this.lastNameError) {
      this.words = [];
      this.result = undefined;
      return;
    }
    this.words = first.words.concat(last.words);
    this.result = NameFortuneService.calculate(first.words, last.words);
  }

  private validate(words: Word[], missing: string[], name: string): string {
    if (missing.length > 0) {
      return WordService.missingMessage(missing);
    }
    if (words.length == 0) {
      return '請輸入' + name;
    }
    if (words.length > 2) {
      return name + '最多兩個字';
    }
    return '';
  }
}
