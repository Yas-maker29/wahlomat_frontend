import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type UUID = string;

export interface WahllisteResponse {
  id: UUID;
  listenname: string;
  gremiumName: string;
  fachbereichName?: string | null;
}
export interface WahllisteRequest {
  listenname: string;
  gremiumId: UUID;
  fachbereichId?: UUID | null;
}


export interface GremiumAntwort {
  gremiumId: string;
  name: string;
  fachbereichName?: string | null;
}

export interface FachbereichAntwort {
  id: string;
  name: string;
}


export type Gremium =
  | 'Akademischer Senat'
  | 'Kuratorium'
  | 'Studierendenparlament (StuPa)'
  | 'Fachbereichsrat'
  | 'Fachschaftsrat';
/*gremium: this.gremium as Gremium dieser code kommt aus ts. es wird gebrueft,
ob gremiumauswahl vom typ Gremium ist (so wie hier festgelegt)
 oder ob ein lehrer string in ts fuer gremium steht. dann muesste ts admin
 fehlermeldung geben :bitte gremium auswaehlen*/

export interface KandidatListenDto {
  kandidatenId: UUID;
  vorname: string;
  nachname: string;
  matrikelnummer: string | null;
}

/*hier wird festgelegt, wie eine Wahlliste im Frontend aussehen soll.*/

@Injectable({ providedIn: 'root' })/*@Injectable()sagt Angular kann diese klasse nutzten
 providedIn: 'root' bedeutet, dass der Service in der gesamten Angular-App verfügbar ist,
 also auch auf anderen Seiten (Routen / Komponenten)*/
export class WahllistenStoreService {/*Diese Klasse kümmert sich um das Speichern, Laden und Verwalten von Wahllisten*/

  private apiUrl = 'http://localhost:8080';

  /*apiUrl ist die Adresse vom Backend,
  die der Service benutzt, um HTTP-Anfragen an Spring Boot zu schicken*/

  constructor(private http: HttpClient) {}
  /*HttpClient ist eine Angular-Klasse die in http gespeichert wird. so kann man
  methoden aufrufen zum ansprechen der endpunkte im backend */

  holeGremien(): Observable<GremiumAntwort[]> {
    return this.http.get<GremiumAntwort[]>(`${this.apiUrl}/api/gremien`);
  }

  /*Die Methode liefert kein direktes Ergebnis, sondern ein Observable zurück.
  das bedeutet daten (Gremium) wird aus DB geladen. der code lauft weiter und wartet
  nicht aud die gremien. daten kommen asynchron. wenn sie geladen sind werden sie benutzt.*/


  holeFachbereiche(): Observable<FachbereichAntwort[]> {
    return this.http.get<FachbereichAntwort[]>(`${this.apiUrl}/api/fachbereiche`);
  }

  //neu: GET /api/fachbereiche/{id}
  holeFachbereich(id: UUID): Observable<FachbereichAntwort> {
    return this.http.get<FachbereichAntwort>(`${this.apiUrl}/api/fachbereiche/${id}`);
  }

  getAlle(): Observable<WahllisteResponse[]> {
    return this.http.get<WahllisteResponse[]>(`${this.apiUrl}/wahllisten`);
  }

  erstellen(request: WahllisteRequest): Observable<UUID> {
    return this.http.post<UUID>(`${this.apiUrl}/wahllisten`, request);
  }

  loeschen(id: UUID): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/wahllisten/${id}`);
  }


 getKandidatenVonWahlliste(wahllisteId: UUID): Observable<KandidatListenDto[]> {
   return this.http.get<KandidatListenDto[]>(
     `${this.apiUrl}/api/wahllisten/${wahllisteId}/kandidaten`
   );
 }

 loescheKandidatVonWahlliste(wahllisteId: UUID, kandidatId: UUID): Observable<void> {
   return this.http.delete<void>(
     `${this.apiUrl}/api/wahllisten/${wahllisteId}/kandidaten/${kandidatId}`
   );
 }




}


