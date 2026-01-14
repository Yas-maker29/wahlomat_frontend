import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WaehlerService {
  private waehlerId: string | null = null;
  private api = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // Erzeugt neuen Wähler im Backend und speichert die ID im Service
  erzeugeNeuenWaehler(): Observable<string> {
    return new Observable<string>((observer) => {
      this.http.post<any>(`${this.api}/waehler`, {}).subscribe({
        next: (response) => {
          this.waehlerId = response.waehlerId;
          console.log("Neue Wähler-ID im Service:", this.waehlerId);
          observer.next(this.waehlerId!); // <-- hier
          observer.complete();
        },
        error: (err) => observer.error(err)
      });
    });
  }


  // Gibt die aktuell gespeicherte Wähler-ID zurück
  getWaehlerId(): string | null {
    return this.waehlerId;
  }
}
