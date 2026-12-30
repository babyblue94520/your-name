import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NameResult } from 'ts/service/name-fortune-service';

@Component({
  standalone: false,
  selector: 'app-name-result',
  templateUrl: './name-result.component.html',
  styleUrls: ['./name-result.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NameResultComponent {
  @Input()
  public result: NameResult;
}
