import { AppCommonModule } from './app-common/app-common.module';
import { AppComponent } from './app.component';
import { BrowserModule } from '@angular/platform-browser';
import {
  RouterModule,
  Routes,
  Router,
  NavigationEnd,
} from '@angular/router';
import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { NotFoundComponent } from './error/not-found/not-found.component';
import { IndexComponent } from './index/index.component';
import { GuideComponent } from './guide/guide.component';
import { BirthComponent } from './birth/birth.component';
import { SourceComponent } from './source/source.component';
import { AppRouteName } from 'ts/ng/router/app';
import { Global } from 'ts/globle';
import { MenuComponent } from 'app/menu/menu.component';
import { FooterComponent } from 'app/footer/footer.component';
import { HeaderComponent } from 'app/header/header.component';
import { CompanyModule } from './company/company.module';
import { MenuRoutes } from 'ts/data/word/routes';
import { WordModule } from './word/word.module';
import { NameModule } from './name/name.module';

const routes: Routes = [
  { path: '', redirectTo: AppRouteName.Index, pathMatch: 'full' },
  { path: AppRouteName.Index, component: IndexComponent },
  { path: AppRouteName.Guide, component: GuideComponent },
  { path: AppRouteName.Birth, component: BirthComponent },
  { path: AppRouteName.Source, component: SourceComponent },
  { path: AppRouteName.Company, children: CompanyModule.routes },
  { path: AppRouteName.Name, children: NameModule.routes },
  { path: AppRouteName.Word, children: WordModule.routes },
  /**
   * NotFound
   */
  { path: '**', component: NotFoundComponent },
];

@NgModule({
  declarations: [
    AppComponent
    , NotFoundComponent
    , HeaderComponent
    , FooterComponent
    , MenuComponent
    , MenuComponent
    , IndexComponent
    , GuideComponent
    , BirthComponent
    , SourceComponent
  ],
  imports: [
    BrowserModule
    , RouterModule.forRoot(routes, { useHash: true })
    , AppCommonModule
    , CompanyModule
    , NameModule
    , WordModule
  ],
  providers: [provideZoneChangeDetection()],
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(private router: Router) {

    Global.routeName = {};
    MenuRoutes.forEach(route => {
      // 公司與姓名學有同名的功能，標題加上所屬分類
      let parent = MenuRoutes.filter(r => r.id == route.parentId)[0];
      Global.routeName[route.path.join('/')] = (parent ? parent.name + '－' : '') + route.name;
    });
    // 路由切換遮罩
    router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        Global.currentRouteName = Global.routeName[e.urlAfterRedirects.split('?')[0]] || '';
      }
    });
    // 加載入動畫物件
    document.body.appendChild(Global.loader.getElement());
  }
}
