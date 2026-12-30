import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppModule } from 'app/app.module';
import { SourceComponent } from './source.component';

describe('SourceComponent', () => {
  it('依教育部規定的格式標示出處，並附上授權條款與使用說明', async () => {
    await TestBed.configureTestingModule({ imports: [AppModule], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(SourceComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toMatch(/中華民國教育部（Ministry of Education, R.O.C.）。《重編國語辭典修訂本》（版本編號：\w+）網址：http:\/\/dict.revised.moe.edu.tw\//);
    expect(element.querySelector('a[href*="by-nd/3.0/tw"]')).toBeTruthy();
    expect(element.querySelector('a[href="assets/doc/moe-reviseddict-license.pdf"]')).toBeTruthy();
  });
});
