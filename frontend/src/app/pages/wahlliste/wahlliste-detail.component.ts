import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';




interface WahllisteDetails {
  id: string;
  listenname: string;
  gremiumName: string;
  fachbereichName?: string | null;
}

interface KandidatListenDto {
  kandidatenId: string;
  vorname: string;
  nachname: string;
  matrikelnummer: string;
}

/* ===== Component ===== */

@Component({
  selector: 'app-wahlliste-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './wahlliste-detail.component.html',
  styleUrls: ['./wahlliste-detail.component.scss']
})
export class WahllisteDetailComponent implements OnInit {

  /* Wahlliste  */
  wahlliste: WahllisteDetails | null = null;
  isLoading = true;
  errorMessage: string | null = null;

  /* Kandidaten  */
  kandidaten: KandidatListenDto[] = [];
  isKandidatenLoading = false;
  kandidatenError: string | null = null;


  private wahllisteApiUrl = 'http://localhost:8080/api/wahlliste';
  private kandidatenApiUrl = 'http://localhost:8080/api/wahllisten';

  kandidatHatBewertet = false;
  private readonly apiBase = 'http://localhost:8080';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private auth: AuthService
  ) {}



  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage = 'Keine Wahllisten-ID gefunden.';
      this.isLoading = false;
      return;
    }
    this.checkBewertungenFinal();
    this.loadWahlliste(id);
  }

  /* Wahlliste laden */

  private loadWahlliste(wahllisteId: string): void {
    this.http.get<WahllisteDetails>(`${this.wahllisteApiUrl}/${wahllisteId}`).subscribe({
      next: (data) => {
        this.wahlliste = data;
        this.isLoading = false;

        // danach Kandidaten laden
        this.loadKandidaten(wahllisteId);
      },
      error: () => {
        this.errorMessage = 'Wahlliste konnte nicht geladen werden.';
        this.isLoading = false;
      }
    });
  }

  /* Kandidaten laden */

  private loadKandidaten(wahllisteId: string): void {
    this.isKandidatenLoading = true;
    this.kandidatenError = null;

    this.http
      .get<KandidatListenDto[]>(`${this.kandidatenApiUrl}/${wahllisteId}/kandidaten`)
      .subscribe({
        next: (list) => {
          this.kandidaten = (list ?? []).sort((a, b) => {
            const n = a.nachname.localeCompare(b.nachname, 'de');
            return n !== 0
              ? n
              : a.vorname.localeCompare(b.vorname, 'de');
          });

          this.isKandidatenLoading = false;
        },

        error: () => {
          this.kandidatenError = 'Kandidaten konnten nicht geladen werden.';
          this.isKandidatenLoading = false;
        }
      });
  }

  private checkBewertungenFinal(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.http.get<any[]>(`${this.apiBase}/bewertungen/kandidat/${kandidatId}`).subscribe({
      next: (rows) => {
        const list = rows ?? [];
        this.kandidatHatBewertet = list.length > 0;
      },
      error: () => {
        // Bei Fehler lieber nicht sperren (sonst ist UI evtl. grundlos blockiert)
        this.kandidatHatBewertet = false;
      }
    });
  }
}

