// Diese Datei ist ein Angular Service, der fuer die gesamte Kommunikation mit dem Backend (API) zustaendig ist.
// Sie beinhaltet die Logik fuer Registrierung, Login und Token-Verwaltung.

// Importiert 'Injectable' von Angular. Dies ist notwendig, um diesen Service in anderen Teilen der Anwendung verwenden zu koennen (Dependency Injection).
import { Injectable } from '@angular/core';
// Importiert 'HttpClient' für HTTP-Anfragen (Kommunikation mit dem Backend) und 'HttpParams' fuer das Senden von Daten in der URL (Query-Parameter)
import { HttpClient, HttpParams } from '@angular/common/http';
// Importiert 'Observable' aus der RxJS-Bibliothek. Alle asynchronen Operationen (wie HTTP-Anfragen ) geben ein Observable zurueck, das man "abonnieren" muss, um die Antwort zu erhalten
import { Observable } from 'rxjs';


export interface LoginAntwort {
  ok: boolean;                 // gibt an ob login erfolgreich war
  rolle: 'ADMIN' | 'KANDIDAT' | null; // weiterleitung
  nachricht: string;           // fehler oder erfolgstext vom backend
  benutzerId: string | null;   // benutzer id für spätere requests
}



// '@Injectable' markiert die Klasse als Service. 'providedIn: 'root'' bedeutet, dass dieser Service in der gesamten Anwendung (global) verfuegbar ist.
@Injectable({ providedIn: 'root' })
// Definition der Service-Klasse
export class AuthService {
  // Dies ist die Basis-URL unseres Backends. Wichtig: Der Frontend-Code weiss, dass das Backend unter dieser Adresse laeuft.
  // Wenn das Backend auf einem anderen Server oder Port laeuft, muss diese Zeile angepasst werden.
  private apiUrl = 'http://localhost:8080/api';

  // Der Konstruktor: Hier wird der 'HttpClient' injiziert. Das bedeutet, Angular stellt uns automatisch eine fertige Instanz des Clients zur Verfuegung, um HTTP-Anfragen zu senden.
  constructor(private http: HttpClient ) {}


  login(email: string, passwort: string): Observable<LoginAntwort> {
    //post login request email und passwort ans backend senden
    return this.http.post<LoginAntwort>(`${this.apiUrl}/login`, { email, passwort });
  }


  // Methode zur Ueberpruefung eines Einmalpassworts (Access Code)
  // Sie nimmt den 'code' als String und gibt ein 'Observable' zurueck, das die Antwort des Backends enthaelt.
  verifyAccess(code: string): Observable<any> {
    // Fuehrt eine HTTP POST-Anfrage an das Backend durch
    // URL: ${this.apiUrl}/einmalpasswort/pruefen -> http://localhost:8080/api/einmalpasswort/pruefen
    // Der Code wird im Body der Anfrage als JSON gesendet: { "code": "..." }.
    // Das Backend (EinmalPasswortController.java ) verarbeitet diese Anfrage
    return this.http.post(`${this.apiUrl}/einmalpasswort/pruefen`, { code } );
  }

  // Methode zur Registrierung eines neuen Benutzers
  // Sie nimmt alle notwendigen Benutzerdaten entgegen.
  register(vorname: string, nachname: string, email: string, passwort: string): Observable<any> {
    // Erstellt 'HttpParams', um die Registrierungsdaten als Query-Parameter in der URL zu senden
    // Das ist eine alternative Methode zur Datenuebertragung an das Backend, anstatt sie im Body zu senden.
    const params = new HttpParams()
      .set('vorname', vorname)
      .set('nachname', nachname)
      .set('email', email)
      .set('passwort', passwort);
    // Fuehrt eine HTTP POST-Anfrage an das Backend durch
    // URL: ${this.apiUrl}/registrieren -> http://localhost:8080/api/registrieren
    // Die Daten werden ueber die 'params' (Query-Parameter ) gesendet. Der Body ist 'null'.
    // Das Backend (LoginController.java oder ein aehnlicher Service) verarbeitet diese Anfrage.
    return this.http.post(`${this.apiUrl}/registrieren`, null, { params } );
  }
  saveLoginInfo(email: string, rolle: string, benutzerId: string | null): void {
    //login daten lokal speichern damit der user eingeloggt bleibt
    localStorage.setItem('auth_email', email);
    localStorage.setItem('auth_rolle', rolle);
    if (benutzerId) {
      localStorage.setItem('auth_id', benutzerId);//nur speichern wenn vorhanden
    }
  }
//aus localstorage auslesen:
  getEmail(): string | null {
    return localStorage.getItem('auth_email');
  }

  getRolle(): string | null {
    return localStorage.getItem('auth_rolle');
  }

  getId(): string | null {
    return localStorage.getItem('auth_id');
  }

  getVorname(): string | null {
    return localStorage.getItem('auth_vorname');
  }

  getNachname(): string | null {
    return localStorage.getItem('auth_nachname');
  }

  clearLoginInfo(): void {
    //alle gespeicherten login infos entfernen
    localStorage.removeItem('auth_email');
    localStorage.removeItem('auth_rolle');
    localStorage.removeItem('auth_id');
  }


  getKandidatenName() {
    const id = this.getId();

    // wir gehen hier davon aus, dass die Id existiert,
    // weil das Profil nur nach Login erreichbar ist
    return this.http.get<{ vorname: string; nachname: string }>(
      `${this.apiUrl}/profil/kandidaten/${id}/name`
    );
  }


}
