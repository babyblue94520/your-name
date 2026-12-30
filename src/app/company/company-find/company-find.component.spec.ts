import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CompanyModule } from 'app/company/company.module';

import { CompanyFindComponent } from './company-find.component';

describe('CompanyFindComponent', () => {
  let component: CompanyFindComponent;
  let fixture: ComponentFixture<CompanyFindComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyModule],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompanyFindComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
