import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AppModule } from 'app/app.module';
import { GuideComponent } from './guide.component';

describe('GuideComponent', () => {
  const open = async (params) => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(params) } } }]
    }).compileComponents();
    Element.prototype.scrollIntoView = () => { };
    const fixture = TestBed.createComponent(GuideComponent);
    fixture.detectChanges();
    return Array.from<Element>(fixture.nativeElement.querySelectorAll('details[open] summary')).map(e => e.textContent);
  };

  it('依網址的 topic 展開對應主題', async () => {
    expect(await open({ topic: 'name-find' })).toEqual(['找姓名']);
  });

  it('沒有 topic 時全部收合', async () => {
    expect(await open({})).toEqual([]);
  });
});
