import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CompanyModule } from 'app/company/company.module';

import { CompanyDescriptionComponent } from './company-description.component';

describe('CompanyDescriptionComponent', () => {
  let component: CompanyDescriptionComponent;
  let fixture: ComponentFixture<CompanyDescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanyDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
