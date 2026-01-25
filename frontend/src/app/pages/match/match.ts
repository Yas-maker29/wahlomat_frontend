import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { WaehlerService } from '../../services/WaehlerService';

interface WahllisteKurzAntwort {
  id: string;        // UUID kommt als string aus dem JSON
  listenname: string;
}

interface MatchKandidat {
  id: string;
  name: string;
  matchPercentage: number;
  wahllisten: WahllisteKurzAntwort[];
  imageUrl: string;
}

@Component({
  selector: 'app-match',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './match.html',
  styleUrls: ['./match.scss']
} )
export class MatchComponent implements OnInit {
  allResults: {
    name: string;
    gremiumId: string;
    candidates: MatchKandidat[];
  }[] = [];

  showEffects: boolean = true;
  isLoading: boolean = true;
  errorMessage: string | null = null;

  private apiUrl = 'http://localhost:8080/api/matching';

  constructor(
    private waehlerService: WaehlerService,
    private http: HttpClient
   ) {}

  ngOnInit(): void {
    this.loadMatchingResults();
    setTimeout(() => this.showEffects = false, 4000);
  }

  loadMatchingResults() {
    const waehlerId = this.waehlerService.getWaehlerId();
    if (!waehlerId) {
      this.errorMessage = "Keine Wähler-ID gefunden.";
      this.isLoading = false;
      return;
    }

    this.http.get<any>(`${this.apiUrl}/${waehlerId}` ).subscribe({
      next: (data) => {
        if (data && data.ergebnisse) {
          this.allResults = data.ergebnisse.map((g: any) => ({
            name: g.gremiumName,
            gremiumId: g.gremiumId,
            candidates: g.topKandidaten.map((k: any) => ({
              id: k.kandidatId,
              name: k.name,
              matchPercentage: k.prozent,
              wahllisten: k.wahllisten ?? [],
              imageUrl: `http://localhost:8080/api/profil/kandidaten/${k.kandidatId}/profilbild`
            } ))
          }));
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = "Fehler beim Laden der Ergebnisse.";
        this.isLoading = false;
      }
    });
  }
}
