import { createSelector } from '@ngrx/store';

export interface SharedHostAuthState {
  user: {
    id: string;
    username: string;
    fullName: string;
    roles: string[];
    permissions: string[];
  } | null;
  accessToken: string | null;
}

/**
 * Selects the host's federated `'auth'` NgRx store slice when mounted inside `hrms-host`.
 * Safely evaluates to `undefined` in standalone `:4203` mode where no host login exists.
 */
export const selectSharedHostAuth = (state: object): SharedHostAuthState | undefined =>
  (state as { auth?: SharedHostAuthState }).auth;

export const selectIsHrUser = createSelector(selectSharedHostAuth, (auth) =>
  Boolean(auth?.accessToken && auth?.user?.roles?.includes('HR')),
);
