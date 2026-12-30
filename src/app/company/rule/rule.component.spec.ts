import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CompanyModule } from 'app/company/company.module';

import { RuleComponent } from './rule.component';

describe('RuleComponent', () => {
  let component: RuleComponent;
  let fixture: ComponentFixture<RuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('列出加上公司行號後仍為吉的筆劃，示範的名稱符合規則', () => {
    expect(component.suffixes.map(s => s.total)).toEqual([29, 45]);
    expect(component.bestNums).toEqual([3, 18, 23, 52, 67, 68]);
    expect(component.bestNums).toContain(component.exampleTotal);
    expect(component.example.map(w => w.type)).toEqual(['土', '金']);
    expect(component.example[0].num).toBeLessThan(component.example[1].num);
  });
});
