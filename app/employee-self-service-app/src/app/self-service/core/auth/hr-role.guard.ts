import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';

import { selectIsHrUser } from './ess-auth.selectors';

export const hrRoleGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  if (store.selectSignal(selectIsHrUser)()) {
    return true;
  }
  return router.createUrlTree(['/self-service/home']);
};
