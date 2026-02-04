import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Aussage, AussageService } from '../../services/aussage.service';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { WaehlerService } from '../../services/WaehlerService';

@Component({
  selector: 'app-waehler',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './waehler.html',
  styleUrls: ['./waehler.scss']
})
export class WaehlerComponent implements OnInit {

  genutztePunkte: number = 0;
  isBewertungAbgeschlossen: boolean = false;
  isScrolledToBottom: boolean = false;

  statements: Aussage[] = [];
  initialStatements: Aussage[] = [];

  maxGesamtPunkte: number = 30;
  waehlerId: string | null = null;

  saveSuccessMessage: string | null = null;
  saveErrorMessage: string | null = null;

  // ===== Modal für "zu viele Punkte" =====
  showLimitModal = false;
  limitTitle = '';
  limitSub = '';

  private api = 'http://localhost:8080';

  constructor(
    private themeService: ThemeToggle,
    private waehlerService: WaehlerService,
    public auth: AuthService,
    private aussagenService: AussageService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.waehlerId = this.waehlerService.getWaehlerId();

    if (!this.waehlerId) {
      console.error("Keine Wähler-ID vorhanden! Bitte zuerst auf Home starten.");
      return;
    }

    this.loadAussagen();
  }

  loadAussagen() {
    this.aussagenService.holeAlleAussagen().subscribe({
      next: (data) => {
        this.statements = data.map(a => ({
          id: a.id,
          inhalt: a.inhalt,
          punktzahl: 0,
          maxPunktzahl: 10,
          answer: null
        }));

        // dynamisch: pro Aussage 3 Gesamtpunkte Budget
        this.maxGesamtPunkte = this.statements.length * 3;

        this.initialStatements = JSON.parse(JSON.stringify(this.statements));
        this.berechneGenutztePunkte();
      },
      error: (err) => console.error("Fehler beim Laden der Aussagen:", err)
    });
  }

  berechneGenutztePunkte(): void {
    this.genutztePunkte = this.statements.reduce(
      (sum, aussage) => sum + (aussage.punktzahl || 0),
      0
    );
  }

  // ===== Modal helpers =====
  private openLimitModal(neueGesamtPunkte: number, aussageAlt: number) {
    const verbleibend = this.maxGesamtPunkte - (this.genutztePunkte - aussageAlt);

    this.limitTitle = `Maximal ${this.maxGesamtPunkte} Punkte erlaubt.`;
    this.limitSub = `Verfügbare Punkte: ${Math.max(0, verbleibend)}`;

    this.showLimitModal = true;
  }

  closeLimitModal() {
    this.showLimitModal = false;
  }

  bewerteAussage(aussage: Aussage, punktzahl: number): void {
    // optional: wenn schon final gespeichert, dann blocken
    if (this.isBewertungAbgeschlossen) return;

    const alt = aussage.punktzahl || 0;
    const neueGesamtPunkte = this.genutztePunkte - alt + punktzahl;

    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte();
    } else {
      // statt alert -> schönes Modal
      this.openLimitModal(neueGesamtPunkte, alt);
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  select(index: number, answer: number) {
    this.statements[index].answer = answer;
  }

  speichernBewertung(): void {
    if (!this.waehlerId) {
      console.error("Keine Wähler-ID vorhanden!");
      this.saveErrorMessage = 'Keine Wähler-ID gefunden. Bitte erneut starten.';
      return;
    }

    const requests = this.statements
      .map(aussage => ({
        aussageId: aussage.id,
        punkte: aussage.punktzahl,
        waehlerId: this.waehlerId
      }))
      .map(body => this.http.post(`${this.api}/waehler-bewertungen`, body));

    forkJoin(requests).subscribe({
      next: () => {
        this.saveErrorMessage = null;
        this.saveSuccessMessage = 'Bewertungen gespeichert.';
        this.router.navigate(['/match']);
      },
      error: err => {
        console.error("Fehler beim Speichern", err);
        this.saveSuccessMessage = null;
        this.saveErrorMessage = 'Fehler beim Speichern. Bitte erneut versuchen.';
      }
    });
  }

  abbrechen(): void {
    this.statements = JSON.parse(JSON.stringify(this.initialStatements));
    this.berechneGenutztePunkte();

    this.waehlerId = null;
    this.saveSuccessMessage = null;
    this.saveErrorMessage = null;

    this.router.navigate(['/home']);
  }
}
