import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NameModule } from 'app/name/name.module';

import { NameThreeComponent } from './name-three.component';

describe('NameThreeComponent', () => {
  let component: NameThreeComponent;
  let fixture: ComponentFixture<NameThreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NameModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NameThreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
