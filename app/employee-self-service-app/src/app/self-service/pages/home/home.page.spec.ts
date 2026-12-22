import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { HomePage } from './home.page';
import { MOCK_EMPLOYEE } from '../../mock/employee.mock';

describe('ESS HomePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([]), provideTranslateService({ fallbackLang: 'en', lang: 'en' })],
    }).compileComponents();
  });

  it('should load the current employee from the mock data source', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    expect(fixture.componentInstance.employee()).toEqual(MOCK_EMPLOYEE);
  });
});
