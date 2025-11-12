import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  verifyAccess(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/einmalpasswort/pruefen`, { code });
  }

  register(vorname: string, nachname: string, email: string, passwort: string): Observable<any> {
    const params = new HttpParams()
      .set('vorname', vorname)
      .set('nachname', nachname)
      .set('email', email)
      .set('passwort', passwort);
    return this.http.post(`${this.apiUrl}/registrieren`, null, { params });
  }

  login(email: string, passwort: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, passwort });
  }

  saveToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  clearToken(): void {
    localStorage.removeItem('auth_token');
  }
}
