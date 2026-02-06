import { Routes } from '@angular/router';
import { authGuard, adminGuard, kandidatGuard } from './guards/auth.guard';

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
      import('./pages/admin/admin').then(m => m.Admin),
    canActivate: [adminGuard]
  },
  {
    path: 'voting',
    loadComponent: () =>
      import('./pages/voting/voting').then(m => m.Voting),
    canActivate: [kandidatGuard]
  },
  {
    path: 'admin/aussagen',
    loadComponent: () =>
      import('./pages/admin/admin-aussagen/admin-aussagen').then(m => m.AdminAussagen),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/wahllisten',
    loadComponent: () =>
      import('./pages/admin/admin-wahllisten/admin-wahllisten')
        .then(m => m.AdminWahllisten),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/wahllisten/neu',
    loadComponent: () =>
      import('./pages/admin/admin-wahllisten/admin-wahllisten-neu/admin-wahllisten-neu')
        .then(m => m.AdminWahllistenNeu),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/kandidaten',
    loadComponent: () =>
      import('./pages/admin/admin-kandidaten-liste/admin-kandidaten-liste')
        .then(m => m.AdminKandidatenListe),
    canActivate: [adminGuard]
  },

  {
    path: 'admin/kandidaten/:id',
    loadComponent: () =>
      import('./pages/admin/admin-kandidaten-profil/admin-kandidaten-profil')
        .then(m => m.AdminKandidatenProfil),
    canActivate: [adminGuard]
  },

  {
    path: 'profil',
    loadComponent: () =>
      import('./pages/profil/profil').then(m => m.ProfilComponent),
    canActivate: [kandidatGuard]
  },
  {
    path: 'kandidaten/:id',
    loadComponent: () =>
      import('./pages/KandidatPublicProfil/kandidat-public-profil')
        .then(m => m.KandidatPublicProfil),
  },
  {
    path: 'wahllisten-kandidat',
    loadComponent: () =>
      import('./pages/wahllisten-kandidat/wahllisten-kandidat').then(m => m.WahllistenKandidatComponent),
    canActivate: [kandidatGuard]
  },
  {
    path: 'waehler',
    loadComponent: () =>
      import('./pages/waehler/waehler').then(m => m.WaehlerComponent)
  },
  {
    path: 'match',
    loadComponent: () =>
      import('./pages/match/match').then(m => m.MatchComponent)
  },
  {
    path: 'wahlliste/:id',
    loadComponent: () =>
      import('./pages/wahlliste/wahlliste-detail.component')
        .then(m => m.WahllisteDetailComponent)
  },



  {
    path: '**',
    redirectTo: ''
  }
];
