import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { LoginResponse, StoredAuthSession } from './auth.models';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    Login: props<{ username: string; password: string }>(),
    'Login Success': props<{ response: LoginResponse; expiresAt: number }>(),
    'Login Failure': props<{ errorKey: string }>(),
    'Session Restored': props<{ session: StoredAuthSession }>(),
    Logout: emptyProps(),
  },
});
