import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

type NameDto = { vorname: string; nachname: string };

@Component({
  selector: 'app-kandidat-public-profil',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './kandidat-public-profil.html',
  styleUrls: ['./kandidat-public-profil.scss']
})
export class KandidatPublicProfil implements OnInit {

  kandidatId!: string;

  isLoading = true;
  error: string | null = null;

  name = '—';
  studiengang = '—';
  freitext = '—';
  fachbereichName = '—';

  profileImage = '';

  private kandidatBase = 'http://localhost:8080/api/profil/kandidaten';
  private fbBase = 'http://localhost:8080/api/fachbereiche';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'Keine Kandidaten-ID gefunden.';
      this.isLoading = false;
      return;
    }

    this.kandidatId = id;

    // Profilbild URL vom Backend laden (JSON)
    this.http.get<any>(`${this.kandidatBase}/${id}/profilbild`).subscribe({
      next: (res) => {
        if (res && res.ok && res.url) {
          this.profileImage = res.url;
        }
      },
      error: () => {
        // Fallback oder Standardbild
        this.profileImage = '';
      }
    });

    const name$ = this.http.get<NameDto>(`${this.kandidatBase}/${id}/name`).pipe(
      map(d => `${d?.vorname ?? ''} ${d?.nachname ?? ''}`.trim() || '—'),
      catchError(() => of('—'))
    );

    const studiengang$ = this.http.get<any>(`${this.kandidatBase}/${id}/studiengang`).pipe(
      map(d => (d?.studiengang ?? '').trim() || '—'),
      catchError(() => of('—'))
    );

    const freitext$ = this.http.get<any>(`${this.kandidatBase}/${id}/freitext`).pipe(
      map(d => (d?.freitext ?? '').trim() || '—'),
      catchError(() => of('—'))
    );

    // Erst Fachbereich-ID holen, dann Name über /api/fachbereiche/{id}
    const fachbereichName$ = this.http.get<any>(`${this.kandidatBase}/${id}/fachbereich`).pipe(
      map(d => d?.fachbereichId ?? null),
      catchError(() => of(null)),
      switchMap((fbId) => {
        if (!fbId) return of('—');
        return this.http.get<any>(`${this.fbBase}/${fbId}`).pipe(
          map(fb => (fb?.name ?? '').trim() || '—'),
          catchError(() => of('—'))
        );
      })
    );

    forkJoin({
      name: name$,
      studiengang: studiengang$,
      freitext: freitext$,
      fachbereichName: fachbereichName$
    }).subscribe({
      next: (res) => {
        this.name = res.name;
        this.studiengang = res.studiengang;
        this.freitext = res.freitext;
        this.fachbereichName = res.fachbereichName;
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Profil konnte nicht geladen werden.';
        this.isLoading = false;
      }
    });
  }
}
