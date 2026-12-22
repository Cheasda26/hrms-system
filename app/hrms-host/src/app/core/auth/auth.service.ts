import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { AuthStorageService } from './auth-storage.service';
import { AuthActions } from './store/auth.actions';
import {
  selectAccessToken,
  selectIsAuthenticated,
  selectUser,
  selectUserInitials,
} from './store/auth.reducer';

export type { AuthUser } from './store/auth.models';

/**
 * Host authentication & permission service exposed via Module Federation (`./AuthService`).
 * Acts strictly as an NgRx store facade (no ad-hoc state in service per AGENTS.md).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly store = inject(Store);
  private readonly storage = inject(AuthStorageService);

  readonly currentUser = this.store.selectSignal(selectUser);
  readonly accessToken = this.store.selectSignal(selectAccessToken);
  readonly isAuthenticated = this.store.selectSignal(selectIsAuthenticated);
  readonly userInitials = this.store.selectSignal(selectUserInitials);

  hasRole(role: string): boolean {
    return this.currentUser()?.roles.includes(role) ?? false;
  }

  hasPermission(permission: string): boolean {
    return this.currentUser()?.permissions.includes(permission) ?? false;
  }

  restoreSession(): void {
    const session = this.storage.load();
    if (session) {
      this.store.dispatch(AuthActions.sessionRestored({ session }));
    }
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
