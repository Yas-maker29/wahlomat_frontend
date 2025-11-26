import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
interface Aussage {
  id: number;
  name: string;
  punktzahl: number;
  maxPunktzahl: number;
}

@Component({
  selector: 'app-voting',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './voting.html',
  styleUrl: './voting.scss',
})
export class Voting implements OnInit {
  maxGesamtPunkte: number = 30;
  aussagen: Aussage[] = [
    { id: 1, name: '1. Erste Aussage: Bau eines neuen Parks', punktzahl: 0, maxPunktzahl: 10 },
    {
      id: 2,
      name: '2. Zweite Aussage: Einführung von mehr Online-Kursen',
      punktzahl: 0,
      maxPunktzahl: 10,
    },
    {
      id: 3,
      name: '3. Dritte Aussage: Modernisierung der Bibliothek',
      punktzahl: 0,
      maxPunktzahl: 10,
    },
    {
      id: 4,
      name: '4. Vierte Aussage: Verbesserung der Mensa-Qualität',
      punktzahl: 0,
      maxPunktzahl: 10,
    },
  ];
  genutztePunkte: number = 0;
  isBewertungAbgeschlossen: boolean = false;
  isScrolledToBottom: boolean = false;

  ngOnInit(): void {
    this.berechneGenutztePunkte();
  }
  @HostListener('window:scroll', ['$event'])
  onScroll(event: Event) {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    this.isScrolledToBottom = scrollTop + windowHeight >= documentHeight - 100;
  }

  berechneGenutztePunkte(): void {
    this.genutztePunkte = this.aussagen.reduce((sum, aussage) => sum + aussage.punktzahl, 0);
  }

  bewerteAussage(aussage: Aussage, punktzahl: number): void {
    const neueGesamtPunkte = this.genutztePunkte - aussage.punktzahl + punktzahl;

    if (neueGesamtPunkte <= this.maxGesamtPunkte) {
      aussage.punktzahl = punktzahl;
      this.berechneGenutztePunkte();
    } else {
      alert(
        `Sie können die maximale Gesamtpunktzahl von ${
          this.maxGesamtPunkte
        } nicht überschreiten. Verfügbare Punkte: ${
          this.maxGesamtPunkte - (this.genutztePunkte - aussage.punktzahl)
        }`
      );
    }
  }

  speichereBewertung(): void {
    this.isBewertungAbgeschlossen = true;
    alert(
      `Bewertung erfolgreich gespeichert! Genutzte Punkte: ${this.genutztePunkte} von ${this.maxGesamtPunkte}.`
    );
  }
}
