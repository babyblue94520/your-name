import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild
} from '@angular/core';
import { Async, CUI, Delay } from '@cui/core';
import { BasicComponent } from 'app/basic-component';
import { MainHeaderHeightNode, MainMenuWidthNode } from 'ts/data/node/common';
import { MenuComponent } from '../menu/menu.component';
import { NavigationEnd, Router } from '@angular/router';


@Component({
  standalone: false,
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent extends BasicComponent implements AfterViewInit {
  /** 各頁面對應的操作指南主題 */
  private static readonly guideTopics = {
    '/name/fortune': 'name-fortune'
    , '/name/find': 'name-find'
    , '/name/three': 'terms'
    , '/name/num': 'terms'
    , '/name/rule': 'terms'
    , '/birth': 'birth'
    , '/company/name': 'company-name'
    , '/company/find': 'company-find'
    , '/company/description': 'company-find'
    , '/company/rule': 'company-find'
    , '/word/word': 'word'
  };
  /** 目前頁面的操作指南主題，沒有對應主題則不顯示按鈕 */
  public guideTopic: string;

  private headerElement: HTMLElement;
  private headerSpaceElement: HTMLElement;
  private focusElement: HTMLInputElement;

  @ViewChild('header')
  public headerRef: ElementRef;
  @ViewChild('headerSpace')
  public headerSpaceRef: ElementRef;
  @ViewChild(MenuComponent)
  public menu: MenuComponent;

  constructor(private cdf: ChangeDetectorRef, private router: Router) {
    super();
    // 路由切換
    router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.guideTopic = HeaderComponent.guideTopics[e.urlAfterRedirects.split('?')[0]];
        this.cdf.markForCheck();
      }
    });
  }

  ngAfterViewInit() {
    this.headerElement = this.headerRef.nativeElement;
    this.headerSpaceElement = this.headerSpaceRef.nativeElement;

    CUI.addElementContentChangeEvent(this.headerElement, this.delayResize.bind(this));
    this.listenNode(MainMenuWidthNode, () => {
      this.paddingLeftChange();
    }, true);

    this.resize();
    window.addEventListener('resize', this.delayResize.bind(this));
    window.addEventListener('resize', this.paddingLeftChange.bind(this));
    document.body.addEventListener('keyup', this.focus.bind(this));
    document.body.addEventListener('click', this.focus.bind(this));
  }

  @Async()
  private paddingLeftChange() {
    let left = MainMenuWidthNode.get();
    if (window.innerWidth < 996 && left > 0) {
      this.headerElement.style.paddingLeft = '0px';
    } else {
      this.headerElement.style.paddingLeft = left + 'px';
    }
    this.cdf.markForCheck();
  }

  @Delay(300)
  private delayResize() {
    this.resize();
  }

  /**
   * 刷新header占用空間的高度
   */
  private resize() {
    let h1 = this.headerSpaceElement.offsetHeight;
    let h2 = this.headerElement.offsetHeight;
    if (this.headerElement
      && h1 != h2) {
      this.headerSpaceElement.style.height = h2 + 'px';
      MainHeaderHeightNode.set(h2);
    }
  }

  /**
   * input or textarea focused 隱藏header，只有小螢幕需要讓出空間
   */
  private focus(e: Event) {
    if (window.innerWidth >= 996) {
      return;
    }
    if (this.focusElement) {
      this.focusElement.removeEventListener('blur', this.show);
    }
    let element = document.activeElement as HTMLInputElement;
    if ((element.tagName == 'INPUT' || element.tagName == 'TEXTAREA') && !element.readOnly && !element.disabled) {
      this.focusElement = element;
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * 開啟選單
   */
  public openMenu() {
    this.menu.openOrClose();
  }

  public show = () => {
    if (this.focusElement) {
      this.focusElement.removeEventListener('blur', this.show);
      this.focusElement = undefined;
    }
    CUI.style(this.headerElement, 'transform', 'translateY(0)');
  }

  public hide() {
    if (this.focusElement) {
      this.focusElement.addEventListener('blur', this.show);
    }
    CUI.style(this.headerElement, 'transform', 'translateY(-100%)');
  }
}
