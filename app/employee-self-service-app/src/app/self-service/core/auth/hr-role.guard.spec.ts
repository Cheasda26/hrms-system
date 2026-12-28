import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Store, provideStore } from '@ngrx/store';

import { SharedHostAuthState, selectIsHrUser } from './ess-auth.selectors';
import { hrRoleGuard } from './hr-role.guard';

describe('hrRoleGuard & selectIsHrUser', () => {
  const routeStub = {} as ActivatedRouteSnapshot;
  const stateStub = { url: '/self-service/employees' } as RouterStateSnapshot;

  function configureWithAuth(authState?: SharedHostAuthState): void {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        authState !== undefined
          ? provideStore({ auth: () => authState })
          : provideStore({}),
      ],
    });
  }

  // AC-EL-22
  it('AC-EL-22 selectIsHrUser returns true only when signed-in user has HR role and valid token', () => {
    configureWithAuth({
      accessToken: 'jwt-hr',
      user: {
        id: 'hr-0001',
        username: 'chan.bopha',
        fullName: 'Chan Bopha',
        roles: ['HR'],
        permissions: ['ESS_VIEW', 'ESS_APPROVE'],
      },
    });
    expect(TestBed.inject(Store).selectSignal(selectIsHrUser)()).toBeTrue();
  });

  // AC-EL-22
  it('AC-EL-22 selectIsHrUser returns false for EMPLOYEE users or standalone unauthenticated store', () => {
    configureWithAuth({
      accessToken: 'jwt-emp',
      user: {
        id: 'emp-0001',
        username: 'sok.dara',
        fullName: 'Sok Dara',
        roles: ['EMPLOYEE'],
        permissions: ['ESS_VIEW'],
      },
    });
    expect(TestBed.inject(Store).selectSignal(selectIsHrUser)()).toBeFalse();

    TestBed.resetTestingModule();
    configureWithAuth(undefined);
    expect(TestBed.inject(Store).selectSignal(selectIsHrUser)()).toBeFalse();
  });

  // AC-EL-23
  it('AC-EL-23 hrRoleGuard allows HR users and redirects non-HR or unauthenticated users to /self-service/home', () => {
    configureWithAuth({
      accessToken: 'jwt-hr',
      user: {
        id: 'hr-0001',
        username: 'chan.bopha',
        fullName: 'Chan Bopha',
        roles: ['HR'],
        permissions: ['ESS_VIEW'],
      },
    });
    const allowed = TestBed.runInInjectionContext(() => hrRoleGuard(routeStub, stateStub));
    expect(allowed).toBeTrue();

    TestBed.resetTestingModule();
    configureWithAuth({
      accessToken: 'jwt-emp',
      user: {
        id: 'emp-0001',
        username: 'sok.dara',
        fullName: 'Sok Dara',
        roles: ['EMPLOYEE'],
        permissions: ['ESS_VIEW'],
      },
    });
    const redirected = TestBed.runInInjectionContext(() => hrRoleGuard(routeStub, stateStub));
    expect(redirected instanceof UrlTree).toBeTrue();
    expect((redirected as UrlTree).toString()).toBe('/self-service/home');
  });
});
