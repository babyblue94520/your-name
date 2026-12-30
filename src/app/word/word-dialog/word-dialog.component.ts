import { AjaxUtil } from '@cui/core';
import { BasicComponent } from 'app/basic-component';
import { BasicState } from 'ts/constant/basic-state';
import { ChangeDetectionStrategy, Component, Input, ViewChild } from '@angular/core';
import { CUI, IAjaxManagerResult } from '@cui/core';
import { DialogComponent } from 'app/app-common/component/dialog/dialog.component';
import { WordService } from 'ts/service/word-service';
import { Word } from 'ts/constant/word';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-word-dialog',
  templateUrl: './word-dialog.component.html',
  styleUrls: ['./word-dialog.component.scss']
})
export class WordDialogComponent extends BasicComponent {
  public state = BasicState.None;
  public form: Word;
  public types = ['金', '木', '水', '火', '土'];
  /** 開啟時五行是否為推定 */
  public guessed = false;
  public error = '';
  @ViewChild(DialogComponent)
  public dialog: DialogComponent;
  @Input()
  public onComplete: Function;
  @Input()
  public onCancel: Function;

  constructor() {
    super();
    this.initForm();
  }

  private initForm() {
    this.form = {
      num: undefined
      , word: ''
      , sound: ''
      , content: ''
      , type: ''
    };
  }

  /**
   * 開啟
   * @param state
   * @param form
   */
  public open(state: BasicState, form: Word) {
    this.state = state;
    this.form = form;
    this.guessed = !!form.guess;
    this.error = '';
    this.dialog.open();
  }

  /**
   * 提交
   */
  public save = () => {
    if (this.state == BasicState.Update) {
      WordService.modify(this.form, this.callback);
    }
  }

  /**
   * 取消
   */
  public cancel = () => {
    this.state = BasicState.None;
    CUI.callFunction(this.onCancel);
  }

  /**
  * 儲存返回
  */
  public callback = (result: IAjaxManagerResult) => {
    if (!result.success) {
      this.error = AjaxUtil.getMessage(result);
      return;
    }
    this.dialog.close();
    CUI.callFunction(this.onComplete);
  }
}
