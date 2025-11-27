import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface fuer die Struktur einer Aussage, wie sie vom Backend erwartet/geliefert wird
export interface Aussage {
  id: string;
  inhalt: string;
  punktzahl: number;
  maxPunktzahl: number;
  answer: number | null;
}

@Injectable({ providedIn: 'root' })
export class AussageService {

  // Basis-URL des Backends, identisch mit AuthService
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // GET /api/aussagen
  // Holt alle Aussagen aus der Datenbank
  // Gibt ein Observable mit einem Array von Aussage-Objekten zurueck
  // Wird z.B. in der Admin-Aussagen-Komponente verwendet, um die Liste zu fuellen
  holeAlleAussagen(): Observable<Aussage[]> {
    return this.http.get<Aussage[]>(`${this.apiUrl}/aussagen`);
  }

  // POST /api/admins/{adminId}/aussagen
  // Erstellt eine neue Aussage fuer einen bestimmten Admin
  // adminId: Eindeutige Kennung des Admins (wird spaeter aus dem Auth-Service bezogen)
  // text: Der Inhalt der neuen Aussage als einfacher String
  // Das Backend erwartet ein JSON-Objekt mit dem Feld "inhalt"
  // Gibt die neu erstellte Aussage (inkl. serverseitig generierter ID) zurueck
  erstelleAussage(adminId: string, text: string): Observable<Aussage> {
    // Das Backend erwartet ein DTO wie AussageErstellenAnfrage, das nur den Text enthaelt.
    const anfrageBody = { inhalt: text };
    return this.http.post<Aussage>(`${this.apiUrl}/admins/${adminId}/aussagen`, anfrageBody);
  }

  // DELETE /api/aussagen/{id}
  // Loescht eine Aussage anhand ihrer eindeutigen ID
  // Gibt void zurueck, da der Server nach erfolgreicher Loeschung keine Daten sendet
  // Wird aufgerufen, wenn der Admin eine Aussage endgueltig entfernen moechte
  loescheAussage(aussageId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/aussagen/${aussageId}`);
  }
}
