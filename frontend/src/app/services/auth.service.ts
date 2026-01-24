// Diese Datei ist ein Angular Service, der fuer die gesamte Kommunikation mit dem Backend (API) zustaendig ist.
// Sie beinhaltet die Logik fuer Registrierung, Login und Profil-Zugriff (Name / Freitext).

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Antwortstruktur vom /login-Endpunkt
export interface LoginAntwort {
  ok: boolean;                       // gibt an ob login erfolgreich war
  rolle: 'ADMIN' | 'KANDIDAT' | null;// rolle für weiterleitung
  nachricht: string;                 // fehler oder erfolgstext vom backend
  benutzerId: string | null;         // benutzer-id für spätere requests (UUID als String)
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  // Basis-URL des Backends
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  //Login: schickt email + passwort ans Backend
  login(email: string, passwort: string): Observable<LoginAntwort> {
    return this.http.post<LoginAntwort>(`${this.apiUrl}/login`, { email, passwort });
  }

  //Einmalpasswort prüfen (Zugangsschlüssel)
  verifyAccess(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/einmalpasswort/pruefen`, { code });
  }

  // Registrierung eines neuen Kandidaten
  register(vorname: string, nachname: string, email: string, passwort: string): Observable<any> {
    const params = new HttpParams()
      .set('vorname', vorname)
      .set('nachname', nachname)
      .set('email', email)
      .set('passwort', passwort);

    return this.http.post(`${this.apiUrl}/registrieren`, null, { params });
  }

  // Login-Infos lokal speichern (damit der User eingeloggt bleibt)
  saveLoginInfo(email: string, rolle: string, benutzerId: string | null): void {
    localStorage.setItem('auth_email', email);
    localStorage.setItem('auth_rolle', rolle);
    if (benutzerId) {
      localStorage.setItem('auth_id', benutzerId);
    }
  }

  getEmail(): string | null {
    return localStorage.getItem('auth_email');
  }

  getRolle(): string | null {
    return localStorage.getItem('auth_rolle');
  }

  getId(): string | null {
    return localStorage.getItem('auth_id');
  }

  clearLoginInfo(): void {
    localStorage.removeItem('auth_email');
    localStorage.removeItem('auth_rolle');
    localStorage.removeItem('auth_id');
    // falls später Vorname/Nachname lokal gespeichert werden:
    localStorage.removeItem('auth_vorname');
    localStorage.removeItem('auth_nachname');
  }

  // Logout: Löscht alle gespeicherten Login-Informationen
  logout(): void {
    this.clearLoginInfo();
  }

  // Holt Vorname + Nachname des Kandidaten über die gespeicherte ID
  // Erwartete Backend-Route: GET /api/profil/kandidaten/{id}/name
  getKandidatenName(): Observable<{ vorname: string; nachname: string }> {
    const id = this.getId();
    // wir gehen davon aus, dass die Id gesetzt ist, weil Profil nur nach Login erreichbar ist
    return this.http.get<{ vorname: string; nachname: string }>(
      `${this.apiUrl}/profil/kandidaten/${id}/name`
    );
  }



  // Freitext laden Info-Box im Profil
  //Backend-Route: GET /api/profil/kandidaten/{id}/freitext
  holeFreitext(): Observable<any> {
    const id = this.getId();
    if (!id) {
      throw new Error('Kein Login: Benutzer-ID fehlt im LocalStorage');
    }

    return this.http.get(`${this.apiUrl}/profil/kandidaten/${id}/freitext`);
  }

  // Freitext einmalig setzen
  // Backend soll KandidatenService.setzeFreitextEinmalig(...) benutzen.
  setzeFreitextEinmalig(freitext: string): Observable<any> {
    const id = this.getId();
    if (!id) {
      throw new Error('Kein Login: Benutzer-ID fehlt im LocalStorage');
    }

    const params = new HttpParams().set('freitext', freitext);
    return this.http.post(`${this.apiUrl}/profil/kandidaten/${id}/freitext`, null, { params });
  }

  getProfilImage(): Observable<any> {
    const id = this.getId();
    if (!id) {
      throw new Error('Kein Login: Benutzer-ID fehlt im LocalStorage');
    }

    return this.http.get(`${this.apiUrl}/profil/kandidaten/${id}/profilbild`, {
      responseType: 'blob'
    });
  }

  uploadProfilImage(bild: File): Observable<any> {
    const id = this.getId();
    if (!id) {
      throw new Error('Kein Login: Benutzer-ID fehlt im LocalStorage');
    }

    const formData = new FormData();
    formData.append('datei', bild);

    return this.http.post(`${this.apiUrl}/profil/kandidaten/${id}/profilbild`, formData);
  }

  deleteProfilImage(): Observable<any> {
    const id = this.getId();
    if (!id) {
      throw new Error('Kein Login: Benutzer-ID fehlt im LocalStorage');
    }

    return this.http.delete(`${this.apiUrl}/profil/kandidaten/${id}/profilbild`);
  }

// Studiengang
setStudiengang(kandidatId: string, studiengang: string) {
  return this.http.post(
    `${this.apiUrl}/profil/kandidaten/${kandidatId}/studiengang`,
    null,
    { params: { studiengang } }
  );
}

getStudiengang(kandidatId: string) {
  return this.http.get(
    `${this.apiUrl}/profil/kandidaten/${kandidatId}/studiengang`
  );
}

// Matrikelnummer
setMatrikelnummer(kandidatId: string, matrikelnummer: string) {
  return this.http.post(
    `${this.apiUrl}/profil/kandidaten/${kandidatId}/matrikelnummer`,
    null,
    { params: { matrikelnummer } }
  );
}

getMatrikelnummer(kandidatId: string) {
  return this.http.get(
    `${this.apiUrl}/profil/kandidaten/${kandidatId}/matrikelnummer`
  );
}

// Fachbereich setzen
  setFachbereich(kandidatId: string, fachbereichId: string) {
    return this.http.post(
      `${this.apiUrl}/profil/kandidaten/${kandidatId}/fachbereich`,
      null,
      { params: { fachbereichId } }
    );
  }

// Fachbereich laden
  getFachbereich(kandidatId: string) {
    return this.http.get<{ ok: boolean; fachbereichId: string }>(
      `${this.apiUrl}/profil/kandidaten/${kandidatId}/fachbereich`
    );
  }

  kandidatHatWahlliste(kandidatId: string): Observable<{ hatWahlliste: boolean }> {
    return this.http.get<{ hatWahlliste: boolean }>(
      `${this.apiUrl}/wahlliste/kandidaten/${kandidatId}/hat-wahlliste`
    );
  }
}
