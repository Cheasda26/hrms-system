import { TestBed } from '@angular/core/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PageEvent } from '@angular/material/paginator';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideTranslateService } from '@ngx-translate/core';

import { HomePage } from './home.page';
import { HomeDashboardActions } from './store/home-dashboard.actions';
import { HomeDashboardResponse } from './store/home-dashboard.models';
import { homeDashboardFeature } from './store/home-dashboard.reducer';

const MOCK_DASHBOARD: HomeDashboardResponse = {
  newsTiles: [
    { code: 'LEGAL_DOCUMENT', labelKey: 'HOME.NEWS.LEGAL_DOCUMENT', icon: 'description', route: '/' },
    { code: 'TRAINING_INFO', labelKey: 'HOME.NEWS.TRAINING_INFO', icon: 'school', route: '/training' },
    { code: 'NOTIFICATION', labelKey: 'HOME.NEWS.NOTIFICATION', icon: 'notifications_none', route: '/' },
    { code: 'VACANCIES', labelKey: 'HOME.NEWS.VACANCIES', icon: 'person_search', route: '/' },
  ],
  publicHolidays: Array.from({ length: 8 }, (_, idx) => ({
    id: `hol-0${idx + 1}`,
    nameEn: `Holiday ${idx + 1}`,
    nameKm: `ថ្ងៃបុណ្យ ${idx + 1}`,
    dateLabelEn: `Date ${idx + 1}`,
    dateLabelKm: `កាលបរិច្ឆេទ ${idx + 1}`,
    startDate: '2027-01-01',
    endDate: '2027-01-01',
  })),
  leaveAndMissions: Array.from({ length: 6 }, (_, idx) => ({
    id: `lm-0${idx + 1}`,
    employeeName: `Employee ${idx + 1}`,
    initials: `E${idx + 1}`,
    typeEn: 'Annual Leave',
    typeKm: 'ច្បាប់ប្រចាំឆ្នាំ',
    startDateLabel: '15-May-2026',
    endDateLabel: '15-May-2026',
    dayCount: 1,
    delegation: 'Delegate',
  })),
  leaderMessage: {
    bankNameEn: 'ARDB Bank',
    bankNameKm: 'ធនាគារ ARDB',
    quoteEn: 'Empowering rural development.',
    quoteKm: 'ពង្រឹងការអភិវឌ្ឍជនបទ។',
    leaderNameEn: 'H.E. Kao Thach',
    leaderNameKm: 'ឯកឧត្តម កៅ ថាច',
  },
  quickLinks: [
    {
      code: 'WEBSITE',
      labelKey: 'HOME.LINKS.VISIT_WEBSITE_LABEL',
      linkTextKey: 'HOME.LINKS.VISIT_WEBSITE_TEXT',
      url: 'https://www.ardb.com.kh',
    },
  ],
};

describe('HomePage (Angular Material Home Dashboard)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideNativeDateAdapter(),
        provideStore(),
        provideState(homeDashboardFeature),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
      ],
    }).compileComponents();
  });

  function setup() {
    const store = TestBed.inject(Store);
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    store.dispatch(HomeDashboardActions.loadSuccess({ data: MOCK_DASHBOARD }));
    fixture.detectChanges();
    return { store, fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('AC-HS-11 dispatches load on init and renders all 6 widgets with Angular Material components', () => {
    // AC-HS-11
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch').and.callThrough();
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    expect(store.dispatch).toHaveBeenCalledWith(HomeDashboardActions.load());

    const { el } = setup();
    expect(el.querySelectorAll('mat-card').length).toBe(6);
    expect(el.querySelectorAll('mat-paginator').length).toBe(2);
    expect(el.querySelector('mat-calendar')).not.toBeNull();
    expect(el.querySelectorAll('[data-testid="holiday-item"]').length).toBe(7);
    expect(el.querySelectorAll('[data-testid="leave-mission-item"]').length).toBe(5);
    expect(el.querySelector('[data-testid="leader-card"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-testid="quick-link-item"]').length).toBe(1);
  });

  it('AC-HS-12 MatPaginator page events paginate holidays and leave/mission and calendar month updates', () => {
    // AC-HS-12
    const { store, fixture, el } = setup();

    fixture.componentInstance.setHolidaysPage(2);
    fixture.componentInstance.setLeaveMissionsPage(2);
    store.dispatch(HomeDashboardActions.setCalendarMonth({ year: 2026, month: 4 }));
    fixture.detectChanges();

    expect(el.querySelectorAll('[data-testid="holiday-item"]').length).toBe(1);
    expect(el.querySelectorAll('[data-testid="leave-mission-item"]').length).toBe(1);
    expect(el.querySelector('[data-testid="calendar-label"]')?.textContent).toContain('May 2026');

    const pager = fixture.debugElement.query((d) => d.nativeElement.getAttribute?.('data-testid') === 'holidays-paginator');
    pager.triggerEventHandler('page', { pageIndex: 0, pageSize: 7, length: 8 } as PageEvent);
    fixture.detectChanges();
    expect(el.querySelectorAll('[data-testid="holiday-item"]').length).toBe(7);
  });

  it('AC-HS-13 links the Training Info news tile to /training', () => {
    // AC-HS-13
    const { el } = setup();
    const tile = el.querySelector('[data-testid="news-tile-TRAINING_INFO"]');
    expect(tile?.getAttribute('href')).toBe('/training');
  });
});
