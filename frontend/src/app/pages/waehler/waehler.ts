import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Aussage, AussageService } from '../../services/aussage.service';

@Component({
  selector: 'app-waehler',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './waehler.html',
  styleUrls: ['./waehler.scss']
})
export class WaehlerComponent implements OnInit {

  // Anzahl der Punkte, die der Benutzer bisher vergeben hat
  genutztePunkte: number = 0;

  // Wird true, sobald der Benutzer seine Bewertung gespeichert hat
  isBewertungAbgeschlossen: boolean = false;

  // Kann später genutzt werden, um den "Speichern"-Button dynamisch zu positionieren
  isScrolledToBottom: boolean = false;

  // Liste aller Aussagen, die bewertet werden sollen
  statements: Aussage[] = [];

  // Speichert den Anfangszustand der Aussagen, um bei Abbrechen alles zurücksetzen zu können
  initialStatements: Aussage[] = [];   // <-- NEU

  // Maximale Punktzahl, die der Benutzer insgesamt verteilen darf
  maxGesamtPunkte: number = 30;

  constructor(
    private themeService: ThemeToggle,      // Service für Dark/Light Mode
    public auth: AuthService,               // Infos zum aktuellen Benutzer
    private aussagenService: AussageService // Backend-Anfragen zu Aussagen
  ) {}

  ngOnInit(): void {
    // Beim Laden der Seite sofort die Aussagen vom Backend abrufen
    this.loadAussagen();
  }

  loadAussagen() {
    // Backend-Request zum Abrufen aller Aussagen
    this.aussagenService.holeAlleAussagen().subscribe({
      next: (data) => {

        // Daten aus dem Backend werden auf unser gewünschtes Format gemappt
        this.statements = data.map(a => ({
          id: a.id,
          inhalt: a.inhalt,     // Text der Aussage
          punktzahl: 0,         // Anfangspunktzahl (immer 0)
          maxPunktzahl: 10,     // Maximalvergabe je Aussage
          answer: null          // Für spätere Auswertungen (z.B. Klick auf Option)
        }));

        // Eine vollständige Kopie speichern, damit "Abbrechen" wieder alles zurücksetzt
        this.initialStatements = JSON.parse(JSON.stringify(this.statements));  // <-- NEU
      },
      error: (err) => console.error("Fehler beim Laden der Aussagen:", err)
    });
  }

  berechneGenutztePunkte(): void {
    // Summiert alle vergebenen Punkte über alle Aussagen
    this.genutztePunkte = this.statements.reduce(
      (sum, aussage) => sum + aussage.punktzahl,
      0
    );
  }

  bewerteAussage(aussage: Aussage, punktzahl: number): void {
    // Berechnet, wie viele Punkte es wären, wenn der Benutzer die neue Punktzahl setzt
    const neueGesamtPunkte = this.genutztePunkte - aussage.punktzahl + punktzahl;

    // Prüft, ob die maximale Punktzahl nicht überschritten wird
    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte(); // Punkte neu berechnen
    } else {
      // Benutzer erhält klare Erklärung, wie viele Punkte übrig sind
      alert(
        `Sie können die maximale Gesamtpunktzahl von ${this.maxGesamtPunkte} nicht überschreiten.
        Verfügbare Punkte: ${this.maxGesamtPunkte - (this.genutztePunkte - aussage.punktzahl)}`
      );
    }
  }

  toggleTheme(): void {
    // Schaltet zwischen Dark- und Light-Theme um
    this.themeService.toggleTheme();
  }

  select(index: number, answer: number) {
    // Speichert eine Antwort / Auswahloption für spätere Analyse (z. B. Matching)
    this.statements[index].answer = answer;
  }

  speichereBewertung(): void {
    // Markiert die Bewertung als abgeschlossen
    this.isBewertungAbgeschlossen = true;

    // Feedback für den Benutzer
    alert(
      `Bewertung erfolgreich gespeichert! Genutzte Punkte: ${this.genutztePunkte} von ${this.maxGesamtPunkte}.`
    );
  }

  abbrechen(): void {
    // Setzt alle Aussagen auf den ursprünglichen Zustand zurück
    this.statements = JSON.parse(JSON.stringify(this.initialStatements));  // <-- FIX

    // Punkte danach neu berechnen
    this.berechneGenutztePunkte();

    alert('Die Bewertung wurde zurückgesetzt. Punkte und Kreise sind auf den Anfangszustand zurückgesetzt.');
  }
}
