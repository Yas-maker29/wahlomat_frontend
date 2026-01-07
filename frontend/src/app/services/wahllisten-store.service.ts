import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

export type Wahlliste = {
  id: number;
  name: string;
  gremium: Gremium;
  fachbereich?: number; /* nur bei Fachbereichsrat/Fachschaftsrat ? = optional*/
};
/*hier wird festgelegt, wie eine Wahlliste im Frontend aussehen soll.*/

@Injectable({ providedIn: 'root' })/*@Injectable()sagt Angular kann diese klasse nutzten
 providedIn: 'root' bedeutet, dass der Service in der gesamten Angular-App verfügbar ist,
 also auch auf anderen Seiten (Routen / Komponenten)*/
export class WahllistenStoreService {/*Diese Klasse kümmert sich um das Speichern, Laden und Verwalten von Wahllisten*/

  private apiUrl = 'http://localhost:8080/api';
  /*apiUrl ist die Adresse vom Backend,
  die der Service benutzt, um HTTP-Anfragen an Spring Boot zu schicken*/

  constructor(private http: HttpClient) {}
  /*HttpClient ist eine Angular-Klasse die in http gespeichert wird. so kann man
  methoden aufrufen zum ansprechen der endpunkte im backend */

  holeGremien(): Observable<Gremium[]> {
    return this.http.get<Gremium[]>(`${this.apiUrl}/gremien`);
  }
  /*Die Methode liefert kein direktes Ergebnis, sondern ein Observable zurück.
  das bedeutet daten (Gremium) wird aus DB geladen. der code lauft weiter und wartet
  nicht aud die gremien. daten kommen asynchron. wenn sie geladen sind werden sie benutzt.*/


  holeFachbereiche(): Observable<number[]> {
    return this.http.get<number[]>(`${this.apiUrl}/fachbereiche`);
  }


  private _wahllisten: Wahlliste[] = [];/*speichert zum testen*/
  private nextId = 1;/*kuenstliche id*/

  getAlle(): Wahlliste[] {
    return [...this._wahllisten];
  }/*Frontend simuliert eine Datenbank*/

  erstellen(data: Omit<Wahlliste, 'id'>): Wahlliste {
    const neu: Wahlliste = { id: this.nextId++, ...data };
    this._wahllisten = [neu, ...this._wahllisten];
    return neu;
  }/*aendern nach anbindung mit backend*/

  loeschen(id: number): void {
    this._wahllisten = this._wahllisten.filter(w => w.id !== id);
  }/*aendern nach anbindung mit backend*/
}
