import { TestBed } from '@angular/core/testing';
import { provideState, provideStore, Store } from '@ngrx/store';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { AuthActions } from '../../core/auth/store/auth.actions';
import { authFeature } from '../../core/auth/store/auth.reducer';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideStore(),
        provideState(authFeature),
        provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
      ],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        LOGIN: {
          TITLE: 'Sign in to ARDB HRMS',
          SUBTITLE: 'Use your Employee or HR account credentials.',
          USERNAME: 'Username',
          PASSWORD: 'Password',
          SUBMIT: 'Sign in',
          USERNAME_REQUIRED: 'Username is required.',
          PASSWORD_REQUIRED: 'Password is required.',
          ERROR_INVALID_CREDENTIALS: 'Invalid username or password.',
        },
      },
      true,
    );
  });

  it('AC-HS-01 dispatches AuthActions.login with trimmed username and password when valid credentials are submitted', () => {
    // AC-HS-01
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch').and.callThrough();

    const fixture = TestBed.createComponent(LoginPage);
    fixture.componentInstance.form.setValue({
      username: '  sok.dara  ',
      password: 'Password123!',
    });
    fixture.componentInstance.onSubmit();

    expect(store.dispatch).toHaveBeenCalledWith(
      AuthActions.login({ username: 'sok.dara', password: 'Password123!' }),
    );
  });

  it('AC-HS-02 renders translated invalid-credentials alert banner when loginFailure errorKey is present', () => {
    // AC-HS-02
    const store = TestBed.inject(Store);
    const fixture = TestBed.createComponent(LoginPage);

    store.dispatch(AuthActions.loginFailure({ errorKey: 'LOGIN.ERROR_INVALID_CREDENTIALS' }));
    fixture.detectChanges();

    const alertEl = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="login-error"]',
    );
    expect(alertEl).not.toBeNull();
    expect(alertEl?.textContent).toContain('Invalid username or password.');
  });

  it('AC-HS-03 blocks submission and displays translated required-field errors when username or password is blank', () => {
    // AC-HS-03
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();

    fixture.componentInstance.form.setValue({ username: '   ', password: '' });
    fixture.componentInstance.onSubmit();
    fixture.detectChanges();

    expect(store.dispatch).not.toHaveBeenCalled();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[data-testid="username-error"]')?.textContent).toContain(
      'Username is required.',
    );
    expect(host.querySelector('[data-testid="password-error"]')?.textContent).toContain(
      'Password is required.',
    );
  });
});
