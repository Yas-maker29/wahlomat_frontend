import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/home/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/home/register/register').then(m => m.Register)
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin/admin').then(m => m.Admin)
  },
   {
    path: 'voting',
    loadComponent: () =>
      import('./pages/voting/voting').then(m => m.Voting)
  },
  {
    path: 'admin/aussagen',
    loadComponent: () =>
      import('./pages/admin/admin-aussagen/admin-aussagen').then(m => m.AdminAussagen)
  },
  {
    path: 'profil',
    loadComponent: () =>
      import('./pages/profil/profil').then(m => m.ProfilComponent)
  },{
    path: 'waehler',
    loadComponent: () =>
      import('./pages/waehler/waehler').then(m => m.WaehlerComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
   
];
