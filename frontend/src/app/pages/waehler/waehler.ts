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

  genutztePunkte: number = 0;
  isBewertungAbgeschlossen: boolean = false;
  isScrolledToBottom: boolean = false;

  statements: Aussage[] = [];
  initialStatements: Aussage[] = [];   // <-- NEU
  maxGesamtPunkte: number = 30;

  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService,
    private aussagenService: AussageService
  ) {}

  ngOnInit(): void {
    this.loadAussagen();
  }

  loadAussagen() {
    this.aussagenService.holeAlleAussagen().subscribe({
      next: (data) => {

        // Statements laden
        this.statements = data.map(a => ({
          id: a.id,
          inhalt: a.inhalt,
          punktzahl: 0,
          maxPunktzahl: 10,
          answer: null
        }));

        // Kopie speichern für Reset
        this.initialStatements = JSON.parse(JSON.stringify(this.statements));  // <-- NEU
      },
      error: (err) => console.error("Fehler beim Laden der Aussagen:", err)
    });
  }

  berechneGenutztePunkte(): void {
    this.genutztePunkte = this.statements.reduce(
      (sum, aussage) => sum + aussage.punktzahl,
      0
    );
  }

  bewerteAussage(aussage: Aussage, punktzahl: number): void {
    const neueGesamtPunkte = this.genutztePunkte - aussage.punktzahl + punktzahl;

    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte();
    } else {
      alert(
        `Sie können die maximale Gesamtpunktzahl von ${this.maxGesamtPunkte} nicht überschreiten.
        Verfügbare Punkte: ${this.maxGesamtPunkte - (this.genutztePunkte - aussage.punktzahl)}`
      );
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  select(index: number, answer: number) {
    this.statements[index].answer = answer;
  }

  speichereBewertung(): void {
    this.isBewertungAbgeschlossen = true;
    alert(
      `Bewertung erfolgreich gespeichert! Genutzte Punkte: ${this.genutztePunkte} von ${this.maxGesamtPunkte}.`
    );
  }

  abbrechen(): void {
    this.statements = JSON.parse(JSON.stringify(this.initialStatements));  // <-- FIX
    this.berechneGenutztePunkte();

    alert('Die Bewertung wurde zurückgesetzt. Punkte und Kreise sind auf den Anfangszustand zurückgesetzt.');
  }
}

