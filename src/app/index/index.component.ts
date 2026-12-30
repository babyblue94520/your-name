import { Component, ChangeDetectionStrategy } from '@angular/core';
import { BasicComponent } from '../basic-component';

@Component({
  standalone: false,
  selector: 'app-index',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IndexComponent extends BasicComponent {
  public groups = [
    {
      name: '姓名學'
      , links: [
        { name: '名字運勢', path: this.AppRoute.Name.Fortune, description: '輸入姓名，查看總分、五格、三才與每個字的意思。' }
        , { name: '找名字', path: this.AppRoute.Name.Find, description: '根據三才配置，一步步找出您喜歡的名字，也能依八字補五行。' }
        , { name: '三才表', path: this.AppRoute.Name.Three, description: '查看天、人、地三格五行配置的吉凶說明。' }
        , { name: '1-81數吉凶', path: this.AppRoute.Name.Num, description: '1、2 為木，3、4 為火，5、6 為土，7、8 為金，9、0 為水，各有不同涵義。' }
        , { name: '好名字規則', path: this.AppRoute.Name.Rule, description: '取名的五個重點、吉的筆劃一覽與實際例子。' }
      ]
    }
    , {
      name: '生辰'
      , links: [
        { name: '生辰八字', path: this.AppRoute.Birth, description: '輸入出生日期與時間，查看八字的五行多寡與骨重幾兩。' }
      ]
    }
    , {
      name: '公司'
      , links: [
        { name: '名字運勢', path: this.AppRoute.Company.Name, description: '計算公司名稱的運勢，不好也別灰心，事在人為，人定勝天。' }
        , { name: '找名字', path: this.AppRoute.Company.Find, description: '準備開公司的朋友有福了，快速找到滿意、風水好的名字。' }
        , { name: '筆劃運勢說明', path: this.AppRoute.Company.Description, description: '說明公司名稱總筆劃的五行與運勢。' }
        , { name: '好名字規則', path: this.AppRoute.Company.Rule, description: '取公司名稱的六個重點、吉的筆劃一覽與實際例子。' }
      ]
    }
  ];

  constructor() { super(); }
}
