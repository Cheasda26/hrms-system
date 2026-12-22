import { Routes } from '@angular/router';

/**
 * Standalone (dev) routing. Mirrors the host so URLs match: the host mounts
 * TrainingModule under /training.
 */
export const routes: Routes = [
  { path: '', redirectTo: 'training', pathMatch: 'full' },
  {
    path: 'training',
    loadChildren: () => import('./training/training.module').then((m) => m.TrainingModule),
  },
];
