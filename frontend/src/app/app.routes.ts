import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Dashboard'
  },
  {
    path: 'logs',
    loadComponent: () =>
      import('./components/logs/logs.component').then(m => m.LogsComponent),
    title: 'Logs'
  },
  {
    path: 'health',
    loadComponent: () =>
      import('./components/health/health.component').then(m => m.HealthComponent),
    title: 'Health Checks'
  },
  {
    path: 'errors',
    loadComponent: () =>
      import('./components/errors/errors.component').then(m => m.ErrorsComponent),
    title: 'Error Reports'
  },
  {
    path: 'backup',
    loadComponent: () =>
      import('./components/backup/backup.component').then(m => m.BackupComponent),
    title: 'Backup Jobs'
  },
  { path: '**', redirectTo: 'dashboard' }
];
