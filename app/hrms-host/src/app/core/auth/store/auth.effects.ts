import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, tap } from 'rxjs';

import { AuthApiService } from '../auth-api.service';
import { AuthStorageService } from '../auth-storage.service';
import { AuthActions } from './auth.actions';

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly authApi = inject(AuthApiService);
  private readonly authStorage = inject(AuthStorageService);
  private readonly router = inject(Router);

  readonly login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ username, password }) =>
        this.authApi.login({ username, password }).pipe(
          map((response) =>
            AuthActions.loginSuccess({
              response,
              expiresAt: Date.now() + response.expiresIn * 1000,
            }),
          ),
          catchError((err: unknown) => {
            const isUnauthorized =
              (err instanceof HttpErrorResponse && err.status === 401) ||
              (typeof err === 'object' &&
                err !== null &&
                'status' in err &&
                (err as { status?: unknown }).status === 401);
            const errorKey = isUnauthorized
              ? 'LOGIN.ERROR_INVALID_CREDENTIALS'
              : 'LOGIN.ERROR_GENERIC';
            return of(AuthActions.loginFailure({ errorKey }));
          }),
        ),
      ),
    ),
  );

  readonly loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ response, expiresAt }) => {
          this.authStorage.save({
            accessToken: response.accessToken,
            expiresAt,
            user: response.user,
          });
          void this.router.navigate(['/']);
        }),
      ),
    { dispatch: false },
  );

  readonly logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => {
          this.authStorage.clear();
          void this.router.navigate(['/login']);
        }),
      ),
    { dispatch: false },
  );
}
