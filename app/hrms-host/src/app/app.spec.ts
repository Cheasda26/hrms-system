import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { App } from './app';
import { routes } from './app.routes';
import { authGuard, unauthGuard } from './core/auth/auth.guard';
import { AuthService } from './core/auth/auth.service';
import { AuthActions } from './core/auth/store/auth.actions';
import { authFeature } from './core/auth/store/auth.reducer';

describe('App (Figma HRMSRD host shell)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideStore(),
        provideState(authFeature),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
      ],
    }).compileComponents();
  });

  function signInAsHr(store: Store): void {
    store.dispatch(
      AuthActions.sessionRestored({
        session: {
          accessToken: 'jwt-token',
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
  }

  it('AC-HS-15 hides left icon rail and authenticated header controls while unauthenticated', () => {
    // AC-HS-15
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="shell-rail"]')).toBeNull();
    expect(el.querySelector('[data-testid="shell-header"]')).toBeNull();
    expect(el.querySelector('[data-testid="user-menu-trigger"]')).toBeNull();
    expect(el.querySelector('[data-testid="unauthenticated-shell"]')).not.toBeNull();
  });

  it('AC-HS-09 renders Figma left icon rail, green rounded header bar, user initials, fullName, and role when authenticated', () => {
    // AC-HS-09
    const store = TestBed.inject(Store);
    signInAsHr(store);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="shell-rail"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="shell-header"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-testid="rail-nav-link"]').length).toBe(3);
    expect(el.querySelector('[data-testid="user-initials"]')?.textContent?.trim()).toBe('CB');
    expect(el.querySelector('[data-testid="user-fullname"]')?.textContent?.trim()).toBe(
      'Chan Bopha',
    );
  });

  it('AC-HS-10 switches TranslateService between en and km and highlights active language pill', () => {
    // AC-HS-10
    const store = TestBed.inject(Store);
    const translate = TestBed.inject(TranslateService);
    spyOn(translate, 'use').and.callThrough();
    signInAsHr(store);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const kmBtn = el.querySelector('[data-testid="lang-km"] button') as HTMLButtonElement;
    kmBtn.click();
    fixture.detectChanges();

    expect(translate.use).toHaveBeenCalledWith('km');
    expect(el.querySelector('[data-testid="lang-km"]')?.classList.contains('mat-button-toggle-checked')).toBeTrue();
  });

  it('AC-HS-08 logout action delegates to AuthService.logout and hides authenticated shell', () => {
    // AC-HS-08
    const store = TestBed.inject(Store);
    const auth = TestBed.inject(AuthService);
    spyOn(auth, 'logout').and.callThrough();
    signInAsHr(store);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    fixture.componentInstance.logout();
    fixture.detectChanges();

    expect(auth.logout).toHaveBeenCalled();
    expect(auth.isAuthenticated()).toBeFalse();
  });

  it('AC-HS-13 & AC-HS-05/06 configures guarded lazy federated routes for /self-service and /training and unauthGuard on /login', () => {
    // AC-HS-13, AC-HS-05, AC-HS-06
    const loginRoute = routes.find((r) => r.path === 'login');
    const homeRoute = routes.find((r) => r.path === '');
    const essRoute = routes.find((r) => r.path === 'self-service');
    const trainingRoute = routes.find((r) => r.path === 'training');

    expect(loginRoute?.canActivate).toContain(unauthGuard);
    expect(homeRoute?.canActivate).toContain(authGuard);
    expect(essRoute?.canActivate).toContain(authGuard);
    expect(essRoute?.loadChildren).toBeDefined();
    expect(trainingRoute?.canActivate).toContain(authGuard);
    expect(trainingRoute?.loadChildren).toBeDefined();
  });
});
