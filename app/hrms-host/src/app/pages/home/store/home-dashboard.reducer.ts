import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { HomeDashboardActions } from './home-dashboard.actions';
import { CalendarCell, HomeDashboardState } from './home-dashboard.models';

export const HOLIDAYS_PAGE_SIZE = 7;
export const LEAVE_MISSIONS_PAGE_SIZE = 5;

const now = new Date();

export const initialHomeDashboardState: HomeDashboardState = {
  data: null,
  loading: false,
  errorKey: null,
  holidaysPage: 1,
  leaveMissionsPage: 1,
  calendarYear: now.getFullYear(),
  calendarMonth: now.getMonth(),
};

function buildCalendarWeeks(year: number, month: number): CalendarCell[][] {
  const today = new Date();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, inCurrentMonth: false, isHighlighted: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday =
      today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
    const isFirstFallback =
      (today.getFullYear() !== year || today.getMonth() !== month) && d === 1;
    cells.push({ day: d, inCurrentMonth: true, isHighlighted: isToday || isFirstFallback });
  }
  let nextDay = 1;
  while (cells.length % 7 !== 0 || cells.length < 35) {
    cells.push({ day: nextDay++, inCurrentMonth: false, isHighlighted: false });
  }

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

const reducer = createReducer(
  initialHomeDashboardState,
  on(
    HomeDashboardActions.load,
    (state): HomeDashboardState => ({
      ...state,
      loading: true,
      errorKey: null,
    }),
  ),
  on(
    HomeDashboardActions.loadSuccess,
    (state, { data }): HomeDashboardState => ({
      ...state,
      data,
      loading: false,
      errorKey: null,
      holidaysPage: 1,
      leaveMissionsPage: 1,
    }),
  ),
  on(
    HomeDashboardActions.loadFailure,
    (state, { errorKey }): HomeDashboardState => ({
      ...state,
      loading: false,
      errorKey,
    }),
  ),
  on(HomeDashboardActions.setHolidaysPage, (state, { page }): HomeDashboardState => {
    const total = Math.max(
      1,
      Math.ceil((state.data?.publicHolidays.length ?? 0) / HOLIDAYS_PAGE_SIZE),
    );
    return {
      ...state,
      holidaysPage: Math.min(Math.max(1, page), total),
    };
  }),
  on(HomeDashboardActions.setLeaveMissionsPage, (state, { page }): HomeDashboardState => {
    const total = Math.max(
      1,
      Math.ceil((state.data?.leaveAndMissions.length ?? 0) / LEAVE_MISSIONS_PAGE_SIZE),
    );
    return {
      ...state,
      leaveMissionsPage: Math.min(Math.max(1, page), total),
    };
  }),
  on(HomeDashboardActions.setCalendarMonth, (state, { year, month }): HomeDashboardState => {
    const normalizedDate = new Date(year, month, 1);
    return {
      ...state,
      calendarYear: normalizedDate.getFullYear(),
      calendarMonth: normalizedDate.getMonth(),
    };
  }),
);

export const homeDashboardFeature = createFeature({
  name: 'homeDashboard',
  reducer,
  extraSelectors: ({
    selectData,
    selectHolidaysPage,
    selectLeaveMissionsPage,
    selectCalendarYear,
    selectCalendarMonth,
  }) => ({
    selectHolidaysTotalPages: createSelector(selectData, (data) =>
      Math.max(1, Math.ceil((data?.publicHolidays.length ?? 0) / HOLIDAYS_PAGE_SIZE)),
    ),
    selectPagedHolidays: createSelector(selectData, selectHolidaysPage, (data, page) => {
      const items = data?.publicHolidays ?? [];
      const start = (page - 1) * HOLIDAYS_PAGE_SIZE;
      return items.slice(start, start + HOLIDAYS_PAGE_SIZE);
    }),
    selectLeaveMissionsTotalPages: createSelector(selectData, (data) =>
      Math.max(1, Math.ceil((data?.leaveAndMissions.length ?? 0) / LEAVE_MISSIONS_PAGE_SIZE)),
    ),
    selectPagedLeaveMissions: createSelector(selectData, selectLeaveMissionsPage, (data, page) => {
      const items = data?.leaveAndMissions ?? [];
      const start = (page - 1) * LEAVE_MISSIONS_PAGE_SIZE;
      return items.slice(start, start + LEAVE_MISSIONS_PAGE_SIZE);
    }),
    selectCalendarWeeks: createSelector(selectCalendarYear, selectCalendarMonth, (year, month) =>
      buildCalendarWeeks(year, month),
    ),
  }),
});

export const {
  name: homeDashboardFeatureKey,
  reducer: homeDashboardReducer,
  selectData: selectDashboardData,
  selectLoading: selectDashboardLoading,
  selectErrorKey: selectDashboardErrorKey,
  selectHolidaysPage,
  selectLeaveMissionsPage,
  selectCalendarYear,
  selectCalendarMonth,
  selectHolidaysTotalPages,
  selectPagedHolidays,
  selectLeaveMissionsTotalPages,
  selectPagedLeaveMissions,
  selectCalendarWeeks,
} = homeDashboardFeature;
