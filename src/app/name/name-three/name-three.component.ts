import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NameFortune } from 'ts/data/entity/entity';
import { NameFortuneBasicsMap, NameFortuneService, NameFortuneSuccessMap } from 'ts/service/name-fortune-service';

@Component({
  standalone: false,
  selector: 'app-name-three',
  templateUrl: './name-three.component.html',
  styleUrls: ['./name-three.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NameThreeComponent {
  public types = ['木', '火', '土', '金', '水'];
  public current = '木';
  public successMap = NameFortuneSuccessMap;
  public basicMap = NameFortuneBasicsMap;
  public fortunes: NameFortune[];

  constructor() {
    this.select(this.current);
  }

  /**
   * 只顯示天格為該五行的配置
   */
  public select(type: string) {
    this.current = type;
    NameFortuneService.findAll({}, (result) => {
      this.fortunes = result.data.filter(f => f.type[0] == type);
    });
  }
}
