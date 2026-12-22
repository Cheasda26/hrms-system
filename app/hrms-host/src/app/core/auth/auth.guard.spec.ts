import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { provideState, provideStore, Store } from '@ngrx/store';

import { authGuard, unauthGuard } from './auth.guard';
import { AuthActions } from './store/auth.actions';
import { authFeature } from './store/auth.reducer';

describe('authGuard & unauthGuard', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideStore(), provideState(authFeature)],
    });
  });

  it('AC-HS-05 authGuard blocks unauthenticated navigation to /, /self-service, and /training and redirects to /login', () => {
    // AC-HS-05
    const router = TestBed.inject(Router);
    for (const url of ['/', '/self-service', '/training']) {
      const result = TestBed.runInInjectionContext(() =>
        authGuard(dummyRoute, { url } as RouterStateSnapshot),
      );
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/login');
    }

    const store = TestBed.inject(Store);
    store.dispatch(
      AuthActions.sessionRestored({
        session: {
          accessToken: 'valid-jwt',
          expiresAt: Date.now() + 60_000,
          user: {
            id: 'emp-0001',
            username: 'sok.dara',
            fullName: 'Sok Dara',
            roles: ['EMPLOYEE'],
            permissions: ['ESS_VIEW', 'TRAINING_VIEW'],
          },
        },
      }),
    );

    const allowed = TestBed.runInInjectionContext(() =>
      authGuard(dummyRoute, { url: '/self-service' } as RouterStateSnapshot),
    );
    expect(allowed).toBeTrue();
  });

  it('AC-HS-06 unauthGuard redirects authenticated users away from /login to / and allows unauthenticated users', () => {
    // AC-HS-06
    const router = TestBed.inject(Router);
    const allowedWhenUnauth = TestBed.runInInjectionContext(() =>
      unauthGuard(dummyRoute, { url: '/login' } as RouterStateSnapshot),
    );
    expect(allowedWhenUnauth).toBeTrue();

    const store = TestBed.inject(Store);
    store.dispatch(
      AuthActions.sessionRestored({
        session: {
          accessToken: 'valid-jwt',
          expiresAt: Date.now() + 60_000,
          user: {
            id: 'hr-0001',
            username: 'chan.bopha',
            fullName: 'Chan Bopha',
            roles: ['HR'],
            permissions: ['ESS_VIEW', 'ESS_APPROVE', 'TRAINING_VIEW', 'TRAINING_APPROVE'],
          },
        },
      }),
    );

    const redirectResult = TestBed.runInInjectionContext(() =>
      unauthGuard(dummyRoute, { url: '/login' } as RouterStateSnapshot),
    );
    expect(redirectResult instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(redirectResult as UrlTree)).toBe('/');
  });
});
