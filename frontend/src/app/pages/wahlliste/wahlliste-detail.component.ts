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

@Component({
  selector: 'app-wahlliste-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './wahlliste-detail.component.html',
  styleUrls: ['./wahlliste-detail.component.scss']
} )
export class WahllisteDetailComponent implements OnInit {
  wahlliste: WahllisteDetails | null = null;
  isLoading = true;
  errorMessage: string | null = null;
  kandidaten: KandidatListenDto[] = [];
  isKandidatenLoading = false;
  kandidatenError: string | null = null;

  // ID zur Markierung des Kandidaten
  highlightId: string | null = null;

  private wahllisteApiUrl = 'http://localhost:8080/api/wahlliste';
  private kandidatenApiUrl = 'http://localhost:8080/api/wahllisten';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private auth: AuthService
   ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    // Highlight-ID aus Query-Parametern lesen
    this.highlightId = this.route.snapshot.queryParamMap.get('highlight');

    if (!id) {
      this.errorMessage = 'Keine Wahllisten-ID gefunden.';
      this.isLoading = false;
      return;
    }
    this.loadWahlliste(id);
  }

  private loadWahlliste(wahllisteId: string): void {
    this.http.get<WahllisteDetails>(`${this.wahllisteApiUrl}/${wahllisteId}` ).subscribe({
      next: (data) => {
        this.wahlliste = data;
        this.isLoading = false;
        this.loadKandidaten(wahllisteId);
      },
      error: () => {
        this.errorMessage = 'Wahlliste konnte nicht geladen werden.';
        this.isLoading = false;
      }
    });
  }

  private loadKandidaten(wahllisteId: string): void {
    this.isKandidatenLoading = true;
    this.http.get<KandidatListenDto[]>(`${this.kandidatenApiUrl}/${wahllisteId}/kandidaten` ).subscribe({
      next: (list) => {
        this.kandidaten = (list ?? []).sort((a, b) => {
          const n = a.nachname.localeCompare(b.nachname, 'de');
          return n !== 0 ? n : a.vorname.localeCompare(b.vorname, 'de');
        });
        this.isKandidatenLoading = false;
      },
      error: () => {
        this.kandidatenError = 'Kandidaten konnten nicht geladen werden.';
        this.isKandidatenLoading = false;
      }
    });
  }
}
