import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { LuckUtil } from 'ts/util/luck-util';

/**
 * 吉凶標籤，以顏色與文字同時表示
 */
@Component({
  standalone: false,
  selector: 'app-luck',
  template: '<span class="luck-tag {{level}}">{{luck}}</span>',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LuckComponent {
  public luck = '';
  public level = 'normal';

  @Input('luck') set _luck(value: string) {
    this.luck = value || '';
    this.level = LuckUtil.level(value);
  }
}
