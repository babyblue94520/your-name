import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FiveTypeWords, Word } from 'ts/constant/word';

interface Group {
  type: string;
  name: string;
  words: Word[];
}

/**
 * 依五行分組選字，預設隱藏罕用字
 */
@Component({
  standalone: false,
  selector: 'app-word-picker',
  templateUrl: './word-picker.component.html',
  styleUrls: ['./word-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WordPickerComponent {
  private words: FiveTypeWords;
  private types = ['木', '火', '土', '金', '水'];
  private showRare = false;
  public groups: Group[] = [];
  public hasGuess = false;

  @Input()
  public selected: Word;
  @Input()
  public prefix = '';
  @Output()
  public pick = new EventEmitter<Word>();

  @Input('words') set _words(value: FiveTypeWords) {
    this.words = value;
    this.refresh();
  }

  @Input('types') set _types(value: string[]) {
    this.types = value;
    this.refresh();
  }

  @Input('rare') set _rare(value: boolean) {
    this.showRare = value;
    this.refresh();
  }

  public trackWord(index: number, word: Word) {
    return word.word;
  }

  /**
   * 五行為推定的字排在後面
   */
  private sort(words: Word[]) {
    return words.filter(w => !w.guess).concat(words.filter(w => w.guess));
  }

  private refresh() {
    this.groups = this.types.map(type => {
      let words: Word[] = (this.words && this.words[type]) || [];
      return {
        type: type
        , name: type == '?' ? '五行未收錄' : type
        , words: this.sort(this.showRare ? words : words.filter(w => !w.rare))
      };
    }).filter(g => g.words.length > 0);
    this.hasGuess = this.groups.some(g => g.words.some(w => w.guess));
  }
}
