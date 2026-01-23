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



  // Aktuell vom Nutzer vergebene Punkte insgesamt
  genutztePunkte: number = 0;

  // Flag, ob die Bewertung abgeschlossen wurde
  isBewertungAbgeschlossen: boolean = false;

  // Flag für Scroll-Status (optional für UI)
  isScrolledToBottom: boolean = false;

  // Array der Aussagen, die bewertet werden
  statements: Aussage[] = [];

  // Kopie der ursprünglichen Aussagen, um Abbrechen zu ermöglichen
  initialStatements: Aussage[] = [];

  // Maximale Punkte, die vergeben werden dürfen
  maxGesamtPunkte: number = 30;

  // ID des aktuellen Wählers, vom Backend generiert
  waehlerId: string | null = null;
 saveSuccessMessage :string|null=null
  saveErrorMessage:string|null=null
  // Basis-URL des Backends
  private api = 'http://localhost:8080';

  constructor(
    private themeService: ThemeToggle,   // Service für Theme-Umschaltung
    private waehlerService: WaehlerService,
    public auth: AuthService,            // Auth-Service für Nutzerinformationen
    private aussagenService: AussageService, // Service zum Laden der Aussagen
    private http: HttpClient,            // HttpClient für Backend-Requests
    private router: Router               // Router für Navigation
  ) {}

  ngOnInit(): void {
    this.waehlerId = this.waehlerService.getWaehlerId();

    if (!this.waehlerId) {
      console.error("Keine Wähler-ID vorhanden! Bitte zuerst auf Home starten.");
      return;
    }

    this.loadAussagen();
  }


  /**
   * Lädt alle Aussagen vom Backend
   * und initialisiert die Arrays für die Bewertung.
   */
  loadAussagen() {
    this.aussagenService.holeAlleAussagen().subscribe({
      next: (data) => {
        this.statements = data.map(a => ({
          id: a.id,
          inhalt: a.inhalt,
          punktzahl: 0,
          maxPunktzahl: 3, // ✅ 3 Punkte pro Aussage
          answer: null
        }));

        // ✅ Maximalpunkte dynamisch setzen
        this.maxGesamtPunkte = this.statements.length * 3;

        this.initialStatements = JSON.parse(JSON.stringify(this.statements));
      }
    });
  }


  /**
   * Berechnet die Summe aller vergebenen Punkte
   * und aktualisiert die Variable genutztePunkte.
   */
  berechneGenutztePunkte(): void {
    this.genutztePunkte = this.statements.reduce(
      (sum, aussage) => sum + aussage.punktzahl,
      0
    );
  }

  /**
   * Ruft das Backend auf, um eine neue Wähler-ID zu erzeugen.
   * Diese ID wird für alle Bewertungen in dieser Sitzung verwendet.
   */
  erzeugeNeuenWaehler() {
    this.http.post<any>(`${this.api}/waehler`, {})
      .subscribe({
        next: (response) => {
          this.waehlerId = response.waehlerId;
          console.log("Neue Wähler-ID:", this.waehlerId);
        },
        error: (err) => console.error("Fehler beim Erzeugen des Wählers:", err)
      });
  }

  /**
   * Bewertet eine einzelne Aussage mit der angegebenen Punktzahl.
   * Prüft, ob die Gesamtpunktzahl die maximal erlaubten Punkte überschreitet.
   */
  bewerteAussage(aussage: Aussage, punktzahl: number): void {
    const neueGesamtPunkte = this.genutztePunkte - aussage.punktzahl + punktzahl;

    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      // Punktzahl setzen und Summe aktualisieren
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte();
    } else {
      // Meldung, falls die maximale Punktzahl überschritten wird
      alert(
        `Maximal ${this.maxGesamtPunkte} Punkte erlaubt!\n` +
        `Verfügbare Punkte: ${this.maxGesamtPunkte - (this.genutztePunkte - aussage.punktzahl)}`
      );
    }
  }

  /**
   * Schaltet das Theme zwischen Hell und Dunkel um.
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  /**
   * Optional: Speichert die Antwort (z. B. Multiple Choice)
   */
  select(index: number, answer: number) {
    this.statements[index].answer = answer;
  }

  /**
   * Speichert alle Bewertungen beim Backend.
   * - Verwendet die einmal erzeugte Wähler-ID.
   * - Sendet nur Aussagen, die Punkte > 0 haben.
   * - Zeigt nach Abschluss eine Bestätigung und navigiert zurück zur Startseite.
   */
  speichernBewertung(): void {
    if (!this.waehlerId) {
      console.error("Keine Wähler-ID vorhanden!");
      return;
    }

    const requests = this.statements.map(aussage => ({
      aussageId: aussage.id,
      punkte: aussage.punktzahl,
      waehlerId: this.waehlerId
    })).map(body =>
      this.http.post(`${this.api}/waehler-bewertungen`, body)
    );

    forkJoin(requests).subscribe({
      next: () => {
        this.router.navigate(['/match']);
      },
      error: err => {
        console.error("Fehler beim Speichern", err);
      }
    });
  }



  /**
   * Bricht die Bewertung ab:
   * - Setzt alle Werte zurück auf den Ursprungszustand
   * - Löscht die Wähler-ID, damit beim nächsten Einstieg eine neue erzeugt wird
   * - Navigiert zurück zur Startseite
   */
  abbrechen(): void {
    this.statements = JSON.parse(JSON.stringify(this.initialStatements));
    this.berechneGenutztePunkte();

    // Wähler-ID verwerfen
    this.waehlerId = null;


    this.router.navigate(['/home']);
  }
}
