import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WordModule } from 'app/word/word.module';

import { WordComponent } from './word.component';

describe('WordComponent', () => {
  let component: WordComponent;
  let fixture: ComponentFixture<WordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WordModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('換頁、查詢與刪除後還原', () => {
    component.clean();
    expect(component.words.length).toBe(WordComponent.pageSize);
    component.goPage(2);
    let word = component.words[0];
    component.remove(word);
    expect([component.page, component.words[0].word == word.word]).toEqual([2, false]);
    component.restore(component.WordChanges.list[0]);
    expect(component.words[0]).toEqual(word);

    component.searchForm.word = '明x';
    component.search();
    expect([component.page, component.total]).toEqual([1, 1]);
    expect(component.missing).toContain('x');
    component.clean();
  });
});
