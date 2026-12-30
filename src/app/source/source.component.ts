import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MoeSource } from 'ts/constant/word';
import { BasicComponent } from '../basic-component';

/**
 * 資料來源與授權，教育部的標示文字與使用說明依授權規定不能省略
 */
@Component({
  standalone: false,
  selector: 'app-source',
  templateUrl: './source.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SourceComponent extends BasicComponent {
  public MoeSource = MoeSource;
  public sources = [
    { name: 'Unicode Unihan', url: 'https://www.unicode.org/charts/unihan.html', use: '漢字、筆劃、讀音與異體字', license: 'Unicode License' }
    , { name: '全字庫', url: 'https://www.cns11643.gov.tw/', use: '讀音', license: '政府資料開放授權條款' }
    , { name: '《康熙字典》全文', url: 'https://github.com/7468696e6b/kangxiDictText', use: '補充字的字義摘錄', license: 'MIT' }
    , { name: 'cjkvi-variants', url: 'https://github.com/cjkvi/cjkvi-variants', use: '異體字對照', license: '見專案說明' }
    , { name: 'yi-bai/ids', url: 'https://github.com/yi-bai/ids', use: '字形結構', license: 'MIT' }
    , { name: 'qieyun-data', url: 'https://github.com/nk2028/qieyun-data', use: '《廣韻》', license: 'CC0' }
    , { name: 'HDIC', url: 'https://github.com/shikeda/HDIC', use: '《玉篇》等', license: 'CC BY-SA 4.0' }
    , { name: 'Wiktionary', url: 'https://kaikki.org/', use: '喃字與壯字，釋義另行撰寫', license: 'CC BY-SA' }
  ];
}
