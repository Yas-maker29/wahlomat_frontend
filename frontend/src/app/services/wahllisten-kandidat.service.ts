import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface WahllisteDto {
  id: string;
  name: string;
  gremiumName?: string;
  fachbereichName?: string;
}

@Injectable({ providedIn: 'root' })
export class WahllistenKandidatService {

  // ✅ Fake-Daten (Admin hätte sie erstellt)
  private readonly fakeWahllisten: WahllisteDto[] = [
    { id: 'w1', name: 'Liste A', gremiumName: 'StuPa'},
    { id: 'w2', name: 'Liste B', gremiumName: 'Akademischer Senat' },
    { id: 'w3', name: 'Liste C', gremiumName: 'Fachbereichsrat', fachbereichName: 'Informatik, Kommunikation und Wirtschaft (FB4)' },
    { id: 'w4', name: 'Liste D', gremiumName: 'Fachschaftsrat', fachbereichName: 'Ingenieurwissenschaften – Energie und Information (FB2)' },
  ];

  // ✅ Fake: Kandidat ist am Anfang z.B. in w2 schon drin
  private readonly fakeJoinedIds = new Set<string>(['w2']);

  /** Alle Wahllisten anzeigen */
  getAlleWahllisten(): Observable<WahllisteDto[]> {
    return of(this.fakeWahllisten).pipe(delay(300));
  }

  /** Meine Wahllisten-IDs */
  getMeineWahllistenIds(_kandidatId: string): Observable<string[]> {
    return of(Array.from(this.fakeJoinedIds)).pipe(delay(200));
  }

  /** Beitreten */
  beitreten(_kandidatId: string, wahllisteId: string): Observable<void> {
    this.fakeJoinedIds.add(wahllisteId);
    return of(void 0).pipe(delay(200));
  }

  /** Austreten */
  austreten(_kandidatId: string, wahllisteId: string): Observable<void> {
    this.fakeJoinedIds.delete(wahllisteId);
    return of(void 0).pipe(delay(200));
  }
}
