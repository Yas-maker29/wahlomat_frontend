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
  templateUrl: './voting.html',
  styleUrls: ['./voting.scss']
})
export class Voting implements OnInit {

  // Anzahl der bisher vergebenen Punkte (über alle Aussagen)
  genutztePunkte: number = 0;

  // Wird gesetzt, nachdem der User auf "Bewertung speichern" klickt
  isBewertungAbgeschlossen: boolean = false;

  // Steuert Styling des Buttons, wenn ans Seitenende gescrollt wird
  isScrolledToBottom: boolean = false;

  // Liste aller Aussagen, die bewertet werden sollen
  statements: Aussage[] = [];

  // Kopie der ursprünglichen Statements, um Reset zu ermöglichen
  initialStatements: Aussage[] = [];

  // Maximal verfügbare Gesamtpunkte
  maxGesamtPunkte: number = 30;

  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService,
    private aussagenService: AussageService
  ) {}

  ngOnInit(): void {
    // Beim Laden der Seite direkt alle Aussagen vom Backend holen
    this.loadAussagen();
  }

  // Lädt alle Aussagen über den Service
  loadAussagen() {
    this.aussagenService.holeAlleAussagen().subscribe({
      next: (data) => {

        // Backend-Daten mappen und lokale Struktur initialisieren
        this.statements = data.map(a => ({
          id: a.id,
          inhalt: a.inhalt,
          punktzahl: 0,       // Startpunktzahl = 0
          maxPunktzahl: 10,   // Jede Aussage kann max. 10 Punkte erhalten
          answer: null
        }));

        // Tiefenkopie speichern, um später zurücksetzen zu können
        this.initialStatements = JSON.parse(JSON.stringify(this.statements));
      },
      error: (err) => console.error("Fehler beim Laden der Aussagen:", err)
    });
  }

  // Summiert alle vergebenen Punkte der User-Bewertung
  berechneGenutztePunkte(): void {
    this.genutztePunkte = this.statements.reduce(
      (sum, aussage) => sum + aussage.punktzahl,
      0
    );
  }

  // Wird aufgerufen, wenn der User auf einen Bewertungskreis klickt
  bewerteAussage(aussage: Aussage, punktzahl: number): void {

    // Berechnung, ob die neue Bewertung das Punktelimit überschreiten würde
    const neueGesamtPunkte = this.genutztePunkte - aussage.punktzahl + punktzahl;

    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      // Bewertung ist gültig → Punkten übernehmen
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte();
    } else {
      // Nutzer wurde über das Punktelimit informiert
      alert(
        `Sie können die maximale Gesamtpunktzahl von ${this.maxGesamtPunkte} nicht überschreiten.
        Verfügbare Punkte: ${this.maxGesamtPunkte - (this.genutztePunkte - aussage.punktzahl)}`
      );
    }
  }

  // Schaltet das Farbschema (Light/Dark Mode)
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  // Alternative Auswahlmethode (falls irgendwo benutzt)
  select(index: number, answer: number) {
    this.statements[index].answer = answer;
  }

  // Speichert die Bewertung des Users (aktuell nur UI-basiert)
  speichereBewertung(): void {
    this.isBewertungAbgeschlossen = true;
    alert(
      `Bewertung erfolgreich gespeichert! Genutzte Punkte: ${this.genutztePunkte} von ${this.maxGesamtPunkte}.`
    );
  }

  // Setzt alle Punkte, Kreise und Bewertungen zurück
  abbrechen(): void {
    // Wiederherstellen der gespeicherten Tiefenkopie
    this.statements = JSON.parse(JSON.stringify(this.initialStatements));

    // Punkte erneut berechnen (werden wieder 0 sein)
    this.berechneGenutztePunkte();

    alert('Die Bewertung wurde zurückgesetzt. Punkte und Kreise sind auf den Anfangszustand zurückgesetzt.');
  }
}
