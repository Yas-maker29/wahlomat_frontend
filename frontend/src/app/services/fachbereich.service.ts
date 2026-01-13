import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Fachbereich {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class FachbereichService {

  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Alle Fachbereiche laden
  getAlleFachbereiche(): Observable<Fachbereich[]> {
    return this.http.get<Fachbereich[]>(`${this.apiUrl}/fachbereiche`);
  }
}
