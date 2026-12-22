import { TestBed } from '@angular/core/testing';
import { provideState, provideStore, Store } from '@ngrx/store';

import { AUTH_STORAGE_KEY, AuthStorageService } from './auth-storage.service';
import { AuthService } from './auth.service';
import { AuthActions } from './store/auth.actions';
import { AuthUser, LoginResponse } from './store/auth.models';
import { authFeature } from './store/auth.reducer';

const MOCK_HR_USER: AuthUser = {
  id: 'hr-0001',
  username: 'chan.bopha',
  fullName: 'Chan Bopha',
  roles: ['HR'],
  permissions: ['ESS_VIEW', 'ESS_APPROVE', 'TRAINING_VIEW', 'TRAINING_APPROVE'],
};

describe('AuthService (federated NgRx facade)', () => {
  beforeEach(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [provideStore(), provideState(authFeature)],
    });
  });

  afterEach(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  });

  it('AC-HS-15 reports unauthenticated state with null user and accessToken when no user is signed in', () => {
    // AC-HS-15
    const service = TestBed.inject(AuthService);
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
    expect(service.accessToken()).toBeNull();
    expect(service.userInitials()).toBe('');
    expect(service.hasRole('HR')).toBeFalse();
    expect(service.hasPermission('ESS_VIEW')).toBeFalse();
  });

  it('AC-HS-14 exposes currentUser, accessToken, isAuthenticated, hasRole, and hasPermission while authenticated', () => {
    // AC-HS-14
    const store = TestBed.inject(Store);
    const service = TestBed.inject(AuthService);
    const response: LoginResponse = {
      accessToken: 'jwt-hr-token',
      tokenType: 'Bearer',
      expiresIn: 28800,
      user: MOCK_HR_USER,
    };

    store.dispatch(
      AuthActions.loginSuccess({
        response,
        expiresAt: Date.now() + 28_800_000,
      }),
    );

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()).toEqual(MOCK_HR_USER);
    expect(service.accessToken()).toBe('jwt-hr-token');
    expect(service.userInitials()).toBe('CB');
    expect(service.hasRole('HR')).toBeTrue();
    expect(service.hasRole('EMPLOYEE')).toBeFalse();
    expect(service.hasPermission('ESS_APPROVE')).toBeTrue();
    expect(service.hasPermission('UNKNOWN')).toBeFalse();
  });

  it('AC-HS-07 restoreSession synchronously rehydrates non-expired stored session on startup', () => {
    // AC-HS-07
    const storage = TestBed.inject(AuthStorageService);
    const service = TestBed.inject(AuthService);

    storage.save({
      accessToken: 'persisted-jwt',
      expiresAt: Date.now() + 60_000,
      user: MOCK_HR_USER,
    });

    service.restoreSession();

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()?.username).toBe('chan.bopha');
    expect(service.accessToken()).toBe('persisted-jwt');
  });

  it('AC-HS-08 logout clears authenticated NgRx state', () => {
    // AC-HS-08
    const store = TestBed.inject(Store);
    const service = TestBed.inject(AuthService);

    store.dispatch(
      AuthActions.sessionRestored({
        session: {
          accessToken: 'persisted-jwt',
          expiresAt: Date.now() + 60_000,
          user: MOCK_HR_USER,
        },
      }),
    );
    expect(service.isAuthenticated()).toBeTrue();

    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
    expect(service.accessToken()).toBeNull();
  });
});
