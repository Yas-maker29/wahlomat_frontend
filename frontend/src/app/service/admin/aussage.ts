import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface Aussage {
  id: string;
  inhalt: string;
  answer?: 'zustimmung' | 'neutral' | 'ablehnung' | null;
  
}

@Injectable({ providedIn: 'root' })
export class AussageService {


  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}


  holeAlleAussagen(): Observable<Aussage[]> {
    return this.http.get<Aussage[]>(`${this.apiUrl}/aussagen`);
  }


  erstelleAussage(adminId: string, text: string): Observable<Aussage> {

    const anfrageBody = { inhalt: text };
    return this.http.post<Aussage>(`${this.apiUrl}/admins/${adminId}/aussagen`, anfrageBody);
  }

  loescheAussage(aussageId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/aussagen/${aussageId}`);
  }
}
