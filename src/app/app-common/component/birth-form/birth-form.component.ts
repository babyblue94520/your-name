import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { BirthResult, BirthService } from 'ts/service/birth-service';
import { BirthStore } from 'ts/service/birth-store';

/**
 * 生日表單，輸入內容由各頁面共用
 */
@Component({
  standalone: false,
  selector: 'app-birth-form',
  templateUrl: './birth-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BirthFormComponent {
  public store = BirthStore;
  public minDate = BirthService.minDate;
  public maxDate = BirthService.maxDate;
  public dateError = '';
  public timeError = '';

  /** 按下按鈕後的結果，輸入有誤則為 undefined */
  @Output()
  public calculated = new EventEmitter<BirthResult>();

  public submit() {
    this.dateError = BirthStore.dateError;
    this.timeError = BirthStore.timeError;
    this.calculated.emit(BirthStore.calculate());
  }
}
