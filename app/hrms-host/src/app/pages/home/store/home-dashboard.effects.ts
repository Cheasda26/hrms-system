import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import { HomeDashboardApiService } from '../home-dashboard-api.service';
import { HomeDashboardActions } from './home-dashboard.actions';

@Injectable()
export class HomeDashboardEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(HomeDashboardApiService);

  readonly load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HomeDashboardActions.load),
      exhaustMap(() =>
        this.api.getHomeDashboard().pipe(
          map((data) => HomeDashboardActions.loadSuccess({ data })),
          catchError(() => of(HomeDashboardActions.loadFailure({ errorKey: 'HOME.ERROR_LOAD' }))),
        ),
      ),
    ),
  );
}
