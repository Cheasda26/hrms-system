import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { firstValueFrom, Observable, of, ReplaySubject, throwError } from 'rxjs';

import { AuthApiService } from '../auth-api.service';
import { AuthStorageService } from '../auth-storage.service';
import { AuthActions } from './auth.actions';
import { AuthEffects } from './auth.effects';
import { LoginResponse } from './auth.models';

const MOCK_LOGIN_RESPONSE: LoginResponse = {
  accessToken: 'signed-jwt-token',
  tokenType: 'Bearer',
  expiresIn: 28800,
  user: {
    id: 'emp-0001',
    username: 'sok.dara',
    fullName: 'Sok Dara',
    roles: ['EMPLOYEE'],
    permissions: ['ESS_VIEW', 'TRAINING_VIEW'],
  },
};

describe('AuthEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: AuthEffects;
  let authApiSpy: jasmine.SpyObj<AuthApiService>;
  let storageSpy: jasmine.SpyObj<AuthStorageService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    authApiSpy = jasmine.createSpyObj<AuthApiService>('AuthApiService', ['login']);
    storageSpy = jasmine.createSpyObj<AuthStorageService>('AuthStorageService', [
      'save',
      'load',
      'clear',
    ]);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);
    routerSpy.navigate.and.resolveTo(true);

    TestBed.configureTestingModule({
      providers: [
        AuthEffects,
        provideMockActions(() => actions$ as Observable<Action>),
        { provide: AuthApiService, useValue: authApiSpy },
        { provide: AuthStorageService, useValue: storageSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    effects = TestBed.inject(AuthEffects);
  });

  it('AC-HS-01 calls POST /v1/auth/login, dispatches loginSuccess, persists session, and navigates to /', async () => {
    // AC-HS-01
    authApiSpy.login.and.returnValue(of(MOCK_LOGIN_RESPONSE));

    actions$.next(AuthActions.login({ username: 'sok.dara', password: 'Password123!' }));
    const result = await firstValueFrom(effects.login$);

    expect(authApiSpy.login).toHaveBeenCalledWith({
      username: 'sok.dara',
      password: 'Password123!',
    });
    expect(result.type).toBe(AuthActions.loginSuccess.type);

    const successAction = result as ReturnType<typeof AuthActions.loginSuccess>;
    actions$.next(successAction);
    await firstValueFrom(effects.loginSuccess$);

    expect(storageSpy.save).toHaveBeenCalledWith(
      jasmine.objectContaining({
        accessToken: 'signed-jwt-token',
        user: MOCK_LOGIN_RESPONSE.user,
      }),
    );
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
  });

  it('AC-HS-02 maps HTTP 401 from POST /v1/auth/login to LOGIN.ERROR_INVALID_CREDENTIALS', async () => {
    // AC-HS-02
    authApiSpy.login.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' })),
    );

    actions$.next(AuthActions.login({ username: 'sok.dara', password: 'wrong' }));
    const result = await firstValueFrom(effects.login$);

    expect(result).toEqual(
      AuthActions.loginFailure({ errorKey: 'LOGIN.ERROR_INVALID_CREDENTIALS' }),
    );
  });

  it('AC-HS-08 clears stored session and redirects to /login on logout', async () => {
    // AC-HS-08
    actions$.next(AuthActions.logout());
    await firstValueFrom(effects.logout$);

    expect(storageSpy.clear).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
