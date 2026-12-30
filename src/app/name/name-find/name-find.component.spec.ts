import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NameModule } from 'app/name/name.module';

import { NameFindComponent } from './name-find.component';
import { BirthStore } from 'ts/service/birth-store';

describe('NameFindComponent', () => {
  let component: NameFindComponent;
  let fixture: ComponentFixture<NameFindComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NameModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NameFindComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('重新開啟頁面後保留原本的選擇', () => {
    const pick = groups => groups.flatMap(g => component.fiveType.flatMap(type => g.words[type]))[0];
    component.selectThree(component.visibleOptions[0]);
    component.selectFirst(pick(component.firstGroups));
    component.selectSecond(pick(component.secondGroups));
    const { firstWord, secondWord, step } = component;

    const reopened = TestBed.createComponent(NameFindComponent).componentInstance;
    expect([reopened.firstWord, reopened.secondWord, reopened.step]).toEqual([firstWord, secondWord, step]);

    reopened.goTo(reopened.Step.First);
    const back = TestBed.createComponent(NameFindComponent).componentInstance;
    expect([back.firstWord, back.secondWord, back.step]).toEqual([firstWord, secondWord, back.Step.First]);
  });

  it('依八字缺的五行優先列出能補的字', () => {
    component.startName = '陳';
    component.findFortunes();
    // 己丑 癸酉 甲子 壬申，缺火；陳屬火
    BirthStore.date = '1949-10-01';
    BirthStore.time = '15:00';
    component.changeBirth(BirthStore.calculate());
    expect(component.needs).toEqual(['火']);
    const surname = component.startNameWords[0].type;
    expect(component.remains).toEqual(surname == '火' ? [] : ['火']);

    // 改成補姓沒有的兩個五行
    component.toggleNeed('火');
    const types = component.needTypes.filter(type => type != surname).slice(0, 2);
    types.forEach(type => component.toggleNeed(type));
    expect(component.pickTypes.slice(0, 2)).toEqual(types);
    expect(component.pickTypes.length).toBe(6);

    // 選了其中一個之後，剩下的排最前面
    component.selectThree(component.visibleOptions[0]);
    const word = component.firstGroups.flatMap(g => g.words[types[0]])[0];
    component.selectFirst(word);
    expect(component.remains).toEqual([types[1]]);
    expect(component.pickTypes[0]).toBe(types[1]);
    component.onlyNeeds = true;
    component.refreshNeeds();
    expect(component.pickTypes).toEqual([types[1]]);

    // 自訂的選擇在重新開啟後保留，換生日則恢復預設
    const reopened = TestBed.createComponent(NameFindComponent).componentInstance;
    expect(reopened.needs).toEqual(types);
    BirthStore.time = '16:00';
    expect(TestBed.createComponent(NameFindComponent).componentInstance.needs).toEqual(['火']);
    reopened.onlyNeeds = false;
    BirthStore.date = BirthStore.time = '';
  });

  it('改了姓就不保留選擇', () => {
    component.selectThree(component.visibleOptions[0]);
    component.startName = '陳';
    component.findFortunes();
    const reopened = TestBed.createComponent(NameFindComponent).componentInstance;
    expect([reopened.startName, reopened.current, reopened.step]).toEqual(['陳', undefined, reopened.Step.Three]);
  });
});
