import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ScoreUtil } from 'ts/util/score-util';
import { BasicComponent } from '../basic-component';

/**
 * 操作指南，網址帶 topic 時直接展開該主題
 */
@Component({
  standalone: false,
  selector: 'app-guide',
  templateUrl: './guide.component.html',
  styleUrls: ['./guide.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GuideComponent extends BasicComponent implements AfterViewInit {
  public topic: string;
  public weights = ScoreUtil.weights;
  public levels = ScoreUtil.levels;

  constructor(route: ActivatedRoute, private elementRef: ElementRef) {
    super();
    this.topic = route.snapshot.queryParamMap.get('topic') || '';
  }

  ngAfterViewInit() {
    let element = this.elementRef.nativeElement.querySelector('details[open]') as HTMLElement;
    if (element) {
      // 等路由切換完成後再捲動
      setTimeout(() => element.scrollIntoView());
    }
  }
}
