import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppCommonModule } from 'app/app-common/app-common.module';

import { QuickDatePickerComponent } from './quick-date-picker.component';

describe('QuickDatePickerComponent', () => {
  let component: QuickDatePickerComponent;
  let fixture: ComponentFixture<QuickDatePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppCommonModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuickDatePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
