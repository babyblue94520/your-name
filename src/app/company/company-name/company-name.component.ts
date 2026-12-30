import { Cache } from '@cui/core';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CompanyFortune } from 'ts/data/entity/entity';
import { CompanyFortuneService } from 'ts/service/company-fortune-service';
import { Word } from 'ts/constant/word';
import { WordParseResult, WordService } from 'ts/service/word-service';

interface Form {
  name1: string;
  name2: string;
}

interface Result {
  title: string;
  name: string;
  /** 實際筆劃 */
  total: number;
  fortune: CompanyFortune;
}

@Component({
  standalone: false,
  selector: 'app-company-name',
  templateUrl: './company-name.component.html',
  styleUrls: ['./company-name.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CompanyNameComponent {
  @Cache.session('CompanyName', {
    name1: '雲擎',
    name2: '雲端科技有限公司'
  })
  public form: Form;

  public error1 = '';
  public error2 = '';
  public words: Word[] = [];
  public results: Result[] = [];

  constructor() { }

  public submit() {
    let main = WordService.parse(this.form.name1);
    let sub = WordService.parse(this.form.name2);
    this.error1 = this.validate(main, '公司名稱');
    this.error2 = this.validate(sub, '公司行號');
    if (this.error1 || this.error2) {
      this.words = [];
      this.results = [];
      return;
    }
    this.words = main.words;
    this.results = [
      this.buildResult('主運', main.words)
      , this.buildResult('總運勢', main.words.concat(sub.words))
    ];
  }

  private buildResult(title: string, words: Word[]): Result {
    let total = words.reduce((sum, w) => sum + w.num, 0);
    return {
      title: title
      , name: words.map(w => w.word).join('')
      , total: total
      , fortune: CompanyFortuneService.getFortuneByNum(total)
    };
  }

  private validate(parsed: WordParseResult, name: string): string {
    if (parsed.missing.length > 0) {
      return WordService.missingMessage(parsed.missing);
    }
    return parsed.words.length == 0 ? '請輸入' + name : '';
  }
}
