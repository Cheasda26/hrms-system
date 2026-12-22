import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { HomeDashboardResponse } from './home-dashboard.models';

export const HomeDashboardActions = createActionGroup({
  source: 'HomeDashboard',
  events: {
    Load: emptyProps(),
    'Load Success': props<{ data: HomeDashboardResponse }>(),
    'Load Failure': props<{ errorKey: string }>(),
    'Set Holidays Page': props<{ page: number }>(),
    'Set Leave Missions Page': props<{ page: number }>(),
    'Set Calendar Month': props<{ year: number; month: number }>(),
  },
});
