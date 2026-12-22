import { Component, OnInit, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatPaginatorModule } from '@angular/material/paginator';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { map, startWith } from 'rxjs';

import { HomeDashboardActions } from './store/home-dashboard.actions';
import {
  HOLIDAYS_PAGE_SIZE,
  LEAVE_MISSIONS_PAGE_SIZE,
  selectCalendarMonth,
  selectCalendarYear,
  selectDashboardData,
  selectDashboardErrorKey,
  selectDashboardLoading,
  selectHolidaysPage,
  selectLeaveMissionsPage,
  selectPagedHolidays,
  selectPagedLeaveMissions,
} from './store/home-dashboard.reducer';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_NAMES_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

@Component({
  selector: 'app-home-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatIconModule,
    MatListModule,
    MatPaginatorModule,
    TranslatePipe,
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit {
  private readonly store = inject(Store);
  private readonly translate = inject(TranslateService);

  readonly holidaysPageSize = HOLIDAYS_PAGE_SIZE;
  readonly leaveMissionsPageSize = LEAVE_MISSIONS_PAGE_SIZE;

  readonly data = this.store.selectSignal(selectDashboardData);
  readonly loading = this.store.selectSignal(selectDashboardLoading);
  readonly errorKey = this.store.selectSignal(selectDashboardErrorKey);

  readonly pagedHolidays = this.store.selectSignal(selectPagedHolidays);
  readonly holidaysPage = this.store.selectSignal(selectHolidaysPage);
  readonly holidaysTotal = computed(() => this.data()?.publicHolidays.length ?? 0);

  readonly pagedLeaveMissions = this.store.selectSignal(selectPagedLeaveMissions);
  readonly leaveMissionsPage = this.store.selectSignal(selectLeaveMissionsPage);
  readonly leaveMissionsTotal = computed(() => this.data()?.leaveAndMissions.length ?? 0);

  readonly calendarYear = this.store.selectSignal(selectCalendarYear);
  readonly calendarMonth = this.store.selectSignal(selectCalendarMonth);
  readonly calendarDate = computed(() => {
    const now = new Date();
    const y = this.calendarYear();
    const m = this.calendarMonth();
    const day = now.getFullYear() === y && now.getMonth() === m ? now.getDate() : 1;
    return new Date(y, m, day);
  });

  readonly currentLang = toSignal(
    this.translate.onLangChange.pipe(
      map((e) => e.lang),
      startWith(this.translate.getCurrentLang() || this.translate.getFallbackLang() || 'en'),
    ),
    { initialValue: 'en' },
  );
  readonly isKhmer = computed(() => this.currentLang() === 'km');

  readonly todayHeaderLabel = computed(() => {
    const d = this.calendarDate();
    const weekday = WEEKDAY_NAMES_EN[d.getDay()] ?? 'Monday';
    const month = MONTH_NAMES_EN[this.calendarMonth()] ?? 'January';
    return `${weekday}, ${d.getDate()} ${month} ${this.calendarYear()}`;
  });

  ngOnInit(): void {
    this.store.dispatch(HomeDashboardActions.load());
  }

  setHolidaysPage(page: number): void {
    this.store.dispatch(HomeDashboardActions.setHolidaysPage({ page }));
  }

  setLeaveMissionsPage(page: number): void {
    this.store.dispatch(HomeDashboardActions.setLeaveMissionsPage({ page }));
  }

  onMonthSelected(date: Date): void {
    this.store.dispatch(
      HomeDashboardActions.setCalendarMonth({ year: date.getFullYear(), month: date.getMonth() }),
    );
  }

  onDateSelected(date: Date | null): void {
    if (date) {
      this.onMonthSelected(date);
    }
  }
}
