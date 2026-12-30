import { Directive, ElementRef, Input } from '@angular/core';

/**
 * 頁面的結果區，放在 .fixed-page 裡，只有這個區塊會捲動。
 * 傳入的值改變時（例如換步驟或新的結果）回到開頭
 */
@Directive({
  standalone: false,
  selector: '[appResults]',
  host: {
    class: 'results'
    , role: 'region'
    , tabindex: '0'
    , 'aria-label': '結果'
  }
})
export class ResultsDirective {
  constructor(private el: ElementRef<HTMLElement>) { }

  @Input() set appResults(value: unknown) {
    this.el.nativeElement.scrollTop = 0;
  }
}
