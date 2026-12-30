import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppCommonModule } from 'app/app-common/app-common.module';

import { ShrinkComponent } from './shrink.component';

describe('ShrinkComponent', () => {
  let component: ShrinkComponent;
  let fixture: ComponentFixture<ShrinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppCommonModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShrinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
