import { Routes } from '@angular/router';

/**
 * Standalone (dev) routing. Mirrors the host so URLs match: the host mounts
 * SelfServiceModule under /self-service.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'self-service', pathMatch: 'full' },
  {
    path: 'self-service',
    loadChildren: () =>
      import('./self-service/self-service.module').then((m) => m.SelfServiceModule),
  },
];
