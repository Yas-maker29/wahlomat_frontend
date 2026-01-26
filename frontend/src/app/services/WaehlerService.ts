import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WaehlerService {
  private api = 'http://localhost:8080';
  private storageKey = 'waehlerId';

  constructor(private http: HttpClient) {}

  erzeugeNeuenWaehler(): Observable<string> {
    return this.http.post<any>(`${this.api}/waehler`, {}).pipe(
      map(res => res.waehlerId as string),
      tap(id => {
        localStorage.setItem(this.storageKey, id);
        console.log('Neue Wähler-ID gespeichert:', id);
      })
    );
  }

  getWaehlerId(): string | null {
    return localStorage.getItem(this.storageKey);
  }

  clearWaehlerId(): void {
    localStorage.removeItem(this.storageKey);
  }
}
