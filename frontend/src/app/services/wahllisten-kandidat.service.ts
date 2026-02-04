import { Injectable } from '@angular/core';
import {forkJoin, map, Observable, of} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import { catchError } from 'rxjs/operators';



// Definiere das DTO für die Kandidaten, die vom Backend kommen
export interface KandidatListenDto {
  kandidatenId: string;
  vorname: string;
  nachname: string;
  matrikelnummer: string;
}

export interface WahllisteDto {
  id: string;
  name: string;
  gremiumName?: string;
  fachbereichName?: string;
  gremiumId?: string;
// kommt vom neuen endpoint (für gremium)

}

@Injectable({ providedIn: 'root' })
export class WahllistenKandidatService {

  // Backend-Endpunkte:
  // - GET    /wahllisten
  // - POST   /api/wahlliste/{wahllisteId}/kandidat/{kandidatId}
  // - DELETE /api/wahlliste/{wahllisteId}/kandidat/{kandidatId}
  // - GET    /api/wahlliste/{wahllisteId}/kandidaten
  private readonly baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  /** Alle Wahllisten anzeigen */
  /** Alle Wahllisten anzeigen (inkl. Gremium + optional Fachbereich) */
  getAlleWahllisten(): Observable<WahllisteDto[]> {
    return this.http
      .get<Array<{ id: string; listenname: string; gremiumName?: string; fachbereichName?: string }>>(
        `${this.baseUrl}/wahllisten`
      )
      .pipe(
        map((rows) =>
          (rows ?? []).map((r) => ({
            id: r.id,
            name: r.listenname,
            gremiumName: r.gremiumName,
            fachbereichName: r.fachbereichName,
          }))
        )
      );
  }


  /**
   * Meine Wahllisten-IDs (Frontend-Lösung ohne extra Backend-Endpoint):
   * Für jede Wahlliste holen wir die Kandidaten der Liste und prüfen,
   * ob kandidatId enthalten ist.
   */
  getMeineWahllistenIds(kandidatId: string, listen: WahllisteDto[]): Observable<string[]> {
    if (!kandidatId || !listen?.length) return of([]);

    const checks = listen.map(w =>
      this.http.get<any[]>(`${this.baseUrl}/api/wahlliste/${w.id}/kandidaten`).pipe(
        map((kandidaten) => {
          const hit = (kandidaten ?? []).some(k => String(k?.id) === String(kandidatId));
          return hit ? w.id : null;
        }),
        // wenn ein einzelner Call fehlschlägt, soll die Seite trotzdem funktionieren
        catchError(() => of(null))
      )
    );

    return forkJoin(checks).pipe(
      map((ids) => ids.filter((x): x is string => !!x))
    );
  }

  /** Beitreten */
  beitreten(kandidatId: string, wahllisteId: string): Observable<void> {
    return this.http
      .post(`${this.baseUrl}/api/wahlliste/${wahllisteId}/kandidat/${kandidatId}`, {})
      .pipe(map(() => void 0));
  }
  // ... in der WahllistenKandidatService Klasse

  public getKandidatenFuerWahlliste(wahllisteId: string): Observable<KandidatListenDto[]> {
    return this.http.get<KandidatListenDto[]>(`${this.baseUrl}/api/wahllisten/${wahllisteId}/kandidaten` );
  }


  /** Austreten */
  austreten(kandidatId: string, wahllisteId: string): Observable<void> {
    return this.http
      .delete(`${this.baseUrl}/api/wahlliste/${wahllisteId}/kandidat/${kandidatId}`)
      .pipe(map(() => void 0));
  }
// neuer endpoint: gefilterte wahllisten für kandidat
  getVerfuegbareWahllisten(kandidatId: string): Observable<WahllisteDto[]> {
    return this.http
      .get<Array<{ id: string; listenname: string; gremiumId: string; gremiumName: string }>>(
        `${this.baseUrl}/api/wahlliste/kandidaten/${kandidatId}/verfuegbare-wahllisten`
      )
      .pipe(
        map((rows) =>
          (rows ?? []).map((r) => ({
            id: r.id,
            name: r.listenname,
            gremiumId: r.gremiumId,
            gremiumName: r.gremiumName
          }))
        )
      );
  }
}
