import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CompanyModule } from 'app/company/company.module';

import { CompanyFindComponent } from './company-find.component';

describe('CompanyFindComponent', () => {
  let component: CompanyFindComponent;
  let fixture: ComponentFixture<CompanyFindComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanyFindComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('重新開啟頁面後保留原本的選擇', () => {
    // 找一組兩個字都選得到的組合
    const pick = () => component.types.flatMap(type => component.words[type])[0];
    for (const group of component.numGroups) {
      component.selectGroup(group);
      component.selectWord(pick());
      if (pick()) {
        component.selectWord(pick());
        break;
      }
    }
    expect(component.done).toBe(true);

    const reopened = TestBed.createComponent(CompanyFindComponent).componentInstance;
    expect(reopened.name).toEqual(component.name);
    expect(reopened.currentGroup).toEqual(component.currentGroup);
    expect(reopened.done).toBe(true);
  });
});
