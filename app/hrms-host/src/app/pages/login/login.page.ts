import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthActions } from '../../core/auth/store/auth.actions';
import { selectErrorKey, selectLoading } from '../../core/auth/store/auth.reducer';

function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = typeof control.value === 'string' ? control.value.trim() : '';
  return value.length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-login-page',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    TranslatePipe,
  ],
  template: `
    <div class="login-wrapper">
      <mat-card appearance="outlined" class="login-card">
        <div class="login-brand">
          <div class="brand-badge"><mat-icon>account_balance</mat-icon></div>
          <h1 class="login-title">{{ 'LOGIN.TITLE' | translate }}</h1>
          <p class="login-subtitle">{{ 'LOGIN.SUBTITLE' | translate }}</p>
        </div>

        @if (errorKey(); as errKey) {
          <div class="login-alert" role="alert" data-testid="login-error">
            <mat-icon>error_outline</mat-icon>
            <span>{{ errKey | translate }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="login-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>{{ 'LOGIN.USERNAME' | translate }}</mat-label>
            <input
              matInput
              type="text"
              formControlName="username"
              autocomplete="username"
              data-testid="username-input"
            />
            @if (form.controls.username.touched && form.controls.username.hasError('required')) {
              <mat-error data-testid="username-error">
                {{ 'LOGIN.USERNAME_REQUIRED' | translate }}
              </mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>{{ 'LOGIN.PASSWORD' | translate }}</mat-label>
            <input
              matInput
              type="password"
              formControlName="password"
              autocomplete="current-password"
              data-testid="password-input"
            />
            @if (form.controls.password.touched && form.controls.password.hasError('required')) {
              <mat-error data-testid="password-error">
                {{ 'LOGIN.PASSWORD_REQUIRED' | translate }}
              </mat-error>
            }
          </mat-form-field>

          <button
            mat-flat-button
            type="submit"
            class="login-submit"
            [disabled]="loading()"
            data-testid="login-submit"
          >
            @if (loading()) {
              <mat-spinner diameter="20" />
            } @else {
              {{ 'LOGIN.SUBMIT' | translate }}
            }
          </button>
        </form>
      </mat-card>
    </div>
  `,
  styles: `
    .login-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 96px);
      padding: var(--hrms-pad-lg);
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      padding: var(--hrms-pad-xl);
      background: var(--hrms-surface-card);
      border: 1px solid var(--hrms-border);
      border-radius: var(--hrms-radius-lg);
    }
    .login-brand {
      text-align: center;
      margin-bottom: var(--hrms-space-lg);
    }
    .brand-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: var(--hrms-radius-full);
      background: var(--hrms-primary-bg-10);
      color: var(--hrms-primary);
      margin-bottom: var(--hrms-space-md1);
    }
    .login-title {
      margin: 0 0 var(--hrms-space-xs);
      font-size: var(--hrms-fs-heading);
      line-height: var(--hrms-lh-heading);
      color: var(--hrms-text-primary);
    }
    .login-subtitle {
      margin: 0;
      font-size: var(--hrms-fs-label);
      line-height: var(--hrms-lh-label);
      color: var(--hrms-text-secondary);
    }
    .login-alert {
      display: flex;
      align-items: center;
      gap: var(--hrms-space-s);
      padding: var(--hrms-pad-md1);
      margin-bottom: var(--hrms-space-md2);
      border-radius: var(--hrms-radius-s);
      background: var(--hrms-status-error-bg);
      color: var(--hrms-status-error);
      font-size: var(--hrms-fs-label);
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: var(--hrms-space-xs);
    }
    .full-width {
      width: 100%;
    }
    .login-submit {
      width: 100%;
      height: 44px;
      background-color: var(--hrms-primary);
      color: var(--hrms-text-on-primary);
      border-radius: var(--hrms-radius-s);
      font-weight: 600;
    }
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly loading = this.store.selectSignal(selectLoading);
  readonly errorKey = this.store.selectSignal(selectErrorKey);

  readonly form = this.fb.nonNullable.group({
    username: ['', [nonBlankValidator]],
    password: ['', [nonBlankValidator]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.store.dispatch(
      AuthActions.login({
        username: username.trim(),
        password,
      }),
    );
  }
}
