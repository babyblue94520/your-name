import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NameModule } from 'app/name/name.module';

import { NameRuleComponent } from './name-rule.component';

describe('NameRuleComponent', () => {
  let component: NameRuleComponent;
  let fixture: ComponentFixture<NameRuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NameModule],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(NameRuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('示範的姓名每一格都是吉', () => {
    expect(component.result.grids.map(g => g.fortune.luck)).toEqual(['吉', '吉', '吉', '吉', '吉']);
    expect(component.result.score.total).toBe(100);
  });

  it('示範的算式與五格的筆劃相同', () => {
    let totals = component.formulas.map(f => f.split('＋').reduce((sum, part) => sum + Number(part.replace(/\D/g, '')), 0));
    expect(totals).toEqual(component.result.grids.map(g => g.total));
  });

  it('列出三才的數量與不是凶的筆劃', () => {
    expect([component.threeCount, component.threeLuckCount]).toEqual([125, 29]);
    expect(component.rows.map(r => r.good.length + r.normal.length).reduce((a, b) => a + b)).toBe(44);
    expect(component.rows[4]).toEqual({ type: '水', good: [], normal: [29, 30, 39] });
  });
});
