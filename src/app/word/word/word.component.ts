import { BasicComponent } from 'app/basic-component';
import { Cache, CUI } from '@cui/core';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { WordDialogComponent } from '../word-dialog/word-dialog.component';
import { WordFilter, WordSearch, WordService } from 'ts/service/word-service';
import { WordChange, WordChanges } from 'ts/service/word-changes';
import { DownloadUtil } from 'ts/util/download-util';
import { Word, WordHome } from 'ts/constant/word';

interface SearchForm extends WordSearch {
  sort: string;
}

function defaultForm(): SearchForm {
  return {
    word: ''
    , content: ''
    , num: undefined
    , type: ''
    , filter: ''
    , sort: ''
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
  public static readonly pageSize = 50;
  public WordHome = WordHome;
  public WordChanges = WordChanges;
  public types = ['金', '木', '水', '火', '土'];
  public filters: { value: WordFilter, name: string }[] = [
    { value: 'main', name: '可選字' }
    , { value: 'rare', name: '可選字中的罕用字' }
    , { value: 'extra', name: '補充字' }
    , { value: 'guess', name: '五行為推定' }
    , { value: 'noSound', name: '讀音不詳' }
    , { value: 'noContent', name: '字義待考' }
  ];

  @ViewChild(WordDialogComponent)
  public dialog: WordDialogComponent;
  @Cache.session('WordSearch', defaultForm())
  public searchForm: SearchForm;

  /** 符合條件的字 */
  public total = 0;
  public page = 1;
  public pages = 1;
  /** 目前這一頁的字 */
  public words: Word[] = [];
  /** 字典沒有的字 */
  public missing = '';
  /** 剛刪除的字，在畫面底部提供還原 */
  public lastRemoved: WordChange;
  /** 換頁或改變條件時更換，讓結果區回到開頭 */
  public view = {};
  private result: Word[] = [];
  /** 取消補充字典的載入通知 */
  private offExtraLoaded: () => void;

  constructor(private cdf: ChangeDetectorRef) {
    super();
    this.search();
    this.offExtraLoaded = WordHome.onExtraLoaded(() => this.reload());
    WordHome.loadExtra();
  }

  ngOnDestroy() {
    super.ngOnDestroy();
    this.offExtraLoaded();
  }

  /**
   * 依條件查詢，回到第一頁
   */
  public search() {
    // 重新指定才會存入暫存
    this.searchForm = { ...this.searchForm };
    this.page = 1;
    this.view = {};
    this.reload();
  }

  /**
   * 清除查詢條件
   */
  public clean() {
    this.searchForm = defaultForm();
    this.search();
  }

  /**
   * 換頁
   */
  public goPage(page: number) {
    this.page = page;
    this.view = {};
    this.show();
  }

  public trackWord(index: number, word: Word) {
    return word.word;
  }

  /**
   * 修改
   */
  public modify(word: Word) {
    this.dialog.open(this.BasicState.Update, CUI.deepClone(word));
  }

  /**
   * 刪除，可以從修改紀錄還原
   */
  public remove(word: Word) {
    WordService.remove(word, (result) => {
      if (result.success) {
        this.reload();
        this.lastRemoved = WordChanges.list.find(c => c.origin.word == word.word);
      } else {
        alert(result.message);
      }
    });
  }

  public restore(change: WordChange) {
    WordChanges.restore(change);
    this.reload();
  }

  /**
   * 下載字典檔
   * @param extra 是否為補充字典
   */
  public download(extra: boolean) {
    let data = JSON.stringify(WordHome.words.filter(w => !!w.extra == extra));
    if (extra) {
      DownloadUtil.js('words-extra.js', 'var WordsExtra = ' + data + ';\n');
    } else {
      DownloadUtil.js('words.js', 'var Words = ' + data + ';\n');
    }
    WordChanges.markDownloaded(extra);
  }

  /**
   * 資料異動後重新查詢，留在目前這一頁
   */
  public reload = () => {
    this.lastRemoved = undefined;
    let sort = this.searchForm.sort ? [this.searchForm.sort] : [];
    WordService.search(this.searchForm, sort, (result) => {
      if (!result.success) {
        alert(result.message);
        return;
      }
      this.result = result.data;
      this.total = result.data.length;
      this.pages = Math.max(1, Math.ceil(this.total / WordComponent.pageSize));
      this.page = Math.min(this.page, this.pages);
      let missing = WordService.isSound(this.searchForm.word) ? [] : WordService.parse(this.searchForm.word).missing;
      this.missing = missing.length ? WordService.missingMessage(missing) : '';
      this.show();
    });
  }

  private show() {
    let start = (this.page - 1) * WordComponent.pageSize;
    // 複製一份，修改後字卡才會更新
    this.words = this.result.slice(start, start + WordComponent.pageSize).map(w => ({ ...w }));
    this.cdf.markForCheck();
  }
}
