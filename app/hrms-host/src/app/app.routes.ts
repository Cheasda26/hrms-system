import { loadRemoteModule } from '@angular-architects/module-federation';
import { Routes } from '@angular/router';

import { authGuard, unauthGuard } from './core/auth/auth.guard';
import { HomePage } from './pages/home/home.page';
import { LoginPage } from './pages/login/login.page';
import { NotFoundPage } from './pages/not-found/not-found.page';

/**
 * Remote names must match the keys in the active mf.manifest*.json file.
 */
export const routes: Routes = [
  { path: 'login', component: LoginPage, canActivate: [unauthGuard] },
  { path: '', component: HomePage, pathMatch: 'full', canActivate: [authGuard] },
  {
    path: 'training',
    canActivate: [authGuard],
    loadChildren: () =>
      loadRemoteModule({
        type: 'manifest',
        remoteName: 'training-app',
        exposedModule: './TrainingModule',
      }).then((m) => m.TrainingModule),
  },
  {
    path: 'self-service',
    canActivate: [authGuard],
    loadChildren: () =>
      loadRemoteModule({
        type: 'manifest',
        remoteName: 'employee-self-service-app',
        exposedModule: './SelfServiceModule',
      }).then((m) => m.SelfServiceModule),
  },
  { path: '**', component: NotFoundPage },
];
