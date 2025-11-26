import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Voting } from './pages/voting/voting';
import { Admin } from './pages/admin/admin';
import { AdminAussagen } from './pages/admin/admin-aussagen/admin-aussagen';
import { ProfilComponent } from './pages/profil/profil';
import { NoNavbar } from './Layouts/no-navbar/no-navbar';
import { YesNavbar } from './Layouts/yes-navbar/yes-navbar';
export const routes: Routes = [
  { path: '', component: Home },
  {
    path: '',
    component: YesNavbar,
    children: [
      { path: 'login', component: Login },
      { path: 'register', component: Register },
      { path: 'profil', component: ProfilComponent },
      { path: 'vote', component: Voting },
    ],
  },

  {
    path: '',
    component: NoNavbar,
    children: [
      { path: 'home', component: Home },
      { path: 'admin', component: Admin },
      { path: 'admin/aussagen', component: AdminAussagen },
    ],
  },

  { path: '**', redirectTo: '/home' },
];
