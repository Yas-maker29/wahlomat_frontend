import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

const redirectToLogin = (router: Router) => router.createUrlTree(['/login']);
const redirectToHome = (router: Router) => router.createUrlTree(['/']);

/**
 * Ein Angular Route Guard, der prueft, ob der Benutzer eingeloggt ist.
 * Wenn nicht eingeloggt, wird der Benutzer zur Login-Seite umgeleitet.
 * Dieser Guard wird nicht mehr direkt in app.routes.ts verwendet, dient aber als Basis.
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Pruefen, ob eine Benutzer-ID im LocalStorage vorhanden ist
  if (authService.getId()) {
    return true; // Benutzer ist eingeloggt
  }

  // Benutzer ist nicht eingeloggt, zur Login-Seite umleiten
  return redirectToLogin(router);
};

/**
 * Ein Angular Route Guard, der prueft, ob der Benutzer die Rolle 'ADMIN' hat.
 * Wenn nicht eingeloggt, Umleitung zu /login.
 * Wenn eingeloggt, aber falsche Rolle, Umleitung zu /.
 */
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Pruefen, ob der Benutzer ueberhaupt eingeloggt ist
  if (!authService.getId()) {
    return redirectToLogin(router);
  }

  // 2. Dann die Rolle pruefen
  if (authService.getRolle() === 'ADMIN') {
    return true; // Benutzer ist Admin
  }

  // 3. Eingeloggt, aber keine Admin-Rolle, zur Startseite umleiten
  return redirectToHome(router);
};

/**
 * Ein Angular Route Guard, der prueft, ob der Benutzer die Rolle 'KANDIDAT' hat.
 * Wenn nicht eingeloggt, Umleitung zu /login.
 * Wenn eingeloggt, aber falsche Rolle, Umleitung zu /.
 */
export const kandidatGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // 1. Pruefen, ob der Benutzer ueberhaupt eingeloggt ist
  if (!authService.getId()) {
    return redirectToLogin(router);
  }

  // 2. Dann die Rolle pruefen
  if (authService.getRolle() === 'KANDIDAT') {
    return true; // Benutzer ist Kandidat
  }

  // 3. Eingeloggt, aber keine Kandidat-Rolle, zur Startseite umleiten
  return redirectToHome(router);
};
