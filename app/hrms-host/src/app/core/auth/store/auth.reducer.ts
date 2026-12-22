import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { AuthActions } from './auth.actions';
import { AuthState } from './auth.models';

export const initialAuthState: AuthState = {
  user: null,
  accessToken: null,
  expiresAt: null,
  loading: false,
  errorKey: null,
};

const reducer = createReducer(
  initialAuthState,
  on(
    AuthActions.login,
    (state): AuthState => ({
      ...state,
      loading: true,
      errorKey: null,
    }),
  ),
  on(
    AuthActions.loginSuccess,
    (state, { response, expiresAt }): AuthState => ({
      ...state,
      user: response.user,
      accessToken: response.accessToken,
      expiresAt,
      loading: false,
      errorKey: null,
    }),
  ),
  on(
    AuthActions.loginFailure,
    (state, { errorKey }): AuthState => ({
      ...state,
      loading: false,
      errorKey,
    }),
  ),
  on(
    AuthActions.sessionRestored,
    (state, { session }): AuthState => ({
      ...state,
      user: session.user,
      accessToken: session.accessToken,
      expiresAt: session.expiresAt,
      loading: false,
      errorKey: null,
    }),
  ),
  on(AuthActions.logout, (): AuthState => initialAuthState),
);

export const authFeature = createFeature({
  name: 'auth',
  reducer,
  extraSelectors: ({ selectUser, selectAccessToken }) => ({
    selectIsAuthenticated: createSelector(
      selectUser,
      selectAccessToken,
      (user, accessToken) => Boolean(user && accessToken),
    ),
    selectUserInitials: createSelector(selectUser, (user) => {
      if (!user?.fullName) {
        return '';
      }
      return user.fullName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
    }),
  }),
});

export const {
  name: authFeatureKey,
  reducer: authReducer,
  selectAuthState,
  selectUser,
  selectAccessToken,
  selectExpiresAt,
  selectLoading,
  selectErrorKey,
  selectIsAuthenticated,
  selectUserInitials,
} = authFeature;
