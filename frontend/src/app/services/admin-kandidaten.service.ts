import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// UUID-Typ als Alias fuer string – zur besseren Lesbarkeit
export type UUID = string;

// DTO fuer die Kandidatenliste (z.B. in der Uebersicht)
export interface KandidatListenDto {
  kandidatenId: UUID;
  vorname: string;
  nachname: string;
  matrikelnummer: string | null; // Backend kann null liefern, wenn nicht vorhanden
}

// DTO fuer das vollstaendige Profil eines Kandidaten
export interface KandidatenProfilDto {
  name: string;
  text: string | null;          // Freitext des Kandidaten (kann fehlen)
  matrikelnummer: string;
  studiengang: string;
  fachbereichName: string | null; // Fachbereich kann optional sein
}

@Injectable({ providedIn: 'root' })
export class AdminKandidatenService {
  // Basis-URL des Backends
  private apiUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // Ruft die alphabetisch sortierte Liste aller Kandidaten ab
  getAllKandidaten(): Observable<KandidatListenDto[]> {
    return this.http.get<KandidatListenDto[]>(`${this.apiUrl}/api/admin/kandidaten`);
  }

  // Laedt das detaillierte Profil eines Kandidaten anhand seiner ID
  getKandidatProfil(kandidatenId: UUID): Observable<KandidatenProfilDto> {
    return this.http.get<KandidatenProfilDto>(
      `${this.apiUrl}/api/profil/kandidaten/admin/kandidaten/${kandidatenId}/profil`
    );
  }

  // Loescht einen kompletten Kandidaten-Eintrag
  deleteKandidat(kandidatenId: UUID): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/api/profil/kandidaten/admin/kandidaten/${kandidatenId}`
    );
  }

  // Entfernt nur den Freitext eines Kandidaten (nicht den gesamten Eintrag)
  deleteFreitext(kandidatenId: UUID): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/api/profil/kandidaten/admin/kandidaten/${kandidatenId}/freitext`
    );
  }
}
