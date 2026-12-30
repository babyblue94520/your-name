import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BirthResult, BirthService } from 'ts/service/birth-service';
import { BirthStore } from 'ts/service/birth-store';
import { BasicComponent } from '../basic-component';

/**
 * 生辰八字的五行與骨重
 */
@Component({
  standalone: false,
  selector: 'app-birth',
  templateUrl: './birth.component.html',
  styleUrls: ['./birth.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BirthComponent extends BasicComponent {
  public result: BirthResult = BirthStore.calculate();

  public formatWeight(weight: number): string {
    return BirthService.formatWeight(weight);
  }
}
