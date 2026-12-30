import { BasicComponent } from 'app/basic-component';
import { Cache, CUI, Grid } from '@cui/core';
import { DomUtil } from 'ts/util/dom-util';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { WordDialogComponent } from '../word-dialog/word-dialog.component';
import { WordService } from 'ts/service/word-service';
import { DownloadUtil } from 'ts/util/download-util';
import { Word, WordHome } from 'ts/constant/word';


interface SearchForm {
  word: string;
  num: number;
  type: string;
}

function defaultForm(): SearchForm {
  return {
    word: ''
    , num: undefined
    , type: ''
  };
}

@Component({
  standalone: false,
  selector: 'app-word'
  , templateUrl: './word.component.html'
  , styleUrls: ['./word.component.scss']
  , changeDetection: ChangeDetectionStrategy.OnPush
})
export class WordComponent extends BasicComponent implements OnDestroy {
  public grid: Grid.Grid<Word>;

  @ViewChild(WordDialogComponent)
  public dialog: WordDialogComponent;
  @Cache.session('Word', defaultForm())
  public searchForm: SearchForm;
  /** 取消補充字典的載入通知 */
  private offExtraLoaded: () => void;

  constructor() {
    super();
    this.grid = this.buildGrid();
    this.grid.load();
    this.offExtraLoaded = WordHome.onExtraLoaded(() => this.grid.reload());
    WordHome.loadExtra();
  }

  ngOnDestroy() {
    super.ngOnDestroy();
    this.offExtraLoaded();
  }

  /**
   * 查詢
   */
  public search() {
    this.grid.load();
  }

  /**
   * 清除查詢條件
   */
  public clean() {
    this.searchForm = defaultForm();
    this.search();
  }

  /**
   * 修改
   */
  public modify = (record: Word, index, e: Event) => {
    e.stopPropagation();
    this.dialog.open(this.BasicState.Update, CUI.deepClone(record), index);
  }

  public download() {
    WordService.findAll({}, (result) => {
      DownloadUtil.js('words.js', 'var Words = ' + JSON.stringify(result.data.filter(w => !w.extra)) + ';');
    });
  }

  /**
   * 下載補充字典
   */
  public downloadExtra() {
    if (WordHome.extraState != 'loaded') {
      alert('補充字典還沒載入完成，請稍候再試');
      return;
    }
    WordService.findAll({}, (result) => {
      DownloadUtil.js('words-extra.js', 'var WordsExtra = ' + JSON.stringify(result.data.filter(w => w.extra)) + ';');
    });
  }

  /**
   * 刪除
   */
  public remove = (record: Word, index, e: Event) => {
    e.stopPropagation();
    if (!window.confirm('確定要刪除「' + record.word + '」？')) {
      return;
    }
    WordService.remove(record, (result) => {
      if (result.success) {
        this.grid.reload();
      } else {
        alert(result.message);
      }
    });
  }

  /**
   * 完成
   */
  public onComplete = () => {
    this.grid.reload();
  }

  /**
   * 產生grid
   */
  private buildGrid() {
    return Grid.GridBuilder.build({
      size: 50
      , singleSort: false
      , rowColumns: [
        {
          value: '', name: '操作', align: 'left', width: '1%', element: true, tdTranslate: true
          , onRender: (value, record, index) => {
            return [
              DomUtil.buildButton({
                text: '修改'
                , className: 'small '
                , onclick: this.modify.bind(this, record, index)
              })
              , DomUtil.buildButton({
                text: '刪除'
                , className: 'bg-accent small '
                , onclick: this.remove.bind(this, record, index)
              })
            ];
          }
        }
        , {
          value: 'word', name: '字', align: 'left', width: '1%', canSort: true
        }
        , { value: 'num', name: '筆劃', align: 'left', width: '1%', canSort: true }
        , {
          value: 'sound', name: '音', align: 'left', width: '1%'
          , onRender: (value) => value || '不詳'
        }
        , {
          value: 'type', name: '五行', align: 'left', width: '1%', canSort: true
          , onRender: (value, record) => value + (record.guess ? '（推定）' : '')
        }
        , {
          value: 'content', name: '字義', align: 'left', width: '100%', maxWidth: '1000px'
          , onRender: (value) => value || '未收錄'
        }
      ]
      , contentColumns: [
        {
          value: 'content', name: ''
        }
      ]
      , onLoad: (pageable: Grid.IPageable, callback: Grid.ILoad<Word>) => {
        WordService.search(this.searchForm, pageable.sort, (result) => {
          if (result.success) {
            callback(result.data);
          } else {
            alert(result.message);
          }
        });
      }
    });
  }
}
