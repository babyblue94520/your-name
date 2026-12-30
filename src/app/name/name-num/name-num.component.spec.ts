import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NameModule } from 'app/name/name.module';

import { NameNumComponent } from './name-num.component';

describe('NameNumComponent', () => {
  let component: NameNumComponent;
  let fixture: ComponentFixture<NameNumComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NameModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NameNumComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
