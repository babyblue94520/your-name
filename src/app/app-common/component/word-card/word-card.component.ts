import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MoeSource, Word } from 'ts/constant/word';

/**
 * 單字資訊，字義過長時先收合
 */
@Component({
  standalone: false,
  selector: 'app-word-card',
  templateUrl: './word-card.component.html',
  styleUrls: ['./word-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WordCardComponent {
  private static readonly foldLength = 60;
  public MoeSource = MoeSource;
  public word: Word;
  public foldable = false;
  public opened = false;

  @Input('word') set _word(word: Word) {
    this.word = word;
    this.opened = false;
    this.foldable = !!word && (word.content.length > WordCardComponent.foldLength || word.content.split('\n').length > 3);
  }

  public toggle() {
    this.opened = !this.opened;
  }
}
