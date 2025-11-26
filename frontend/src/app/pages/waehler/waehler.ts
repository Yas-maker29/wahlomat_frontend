import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import {Aussage, AussageService } from '../../services/aussage.service';

@Component({
  selector: 'app-waehler',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './waehler.html',
  styleUrls: ['./waehler.scss']
})
export class WaehlerComponent implements OnInit {

  statements: Aussage[] = [];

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
        // answer Feld hinzufügen
        this.statements = data.map(a => ({ ...a, answer: null }));
      },
      error: (err) => console.error("Fehler beim Laden der Aussagen:", err)
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  select(index: number, answer: "zustimmung" | "neutral" | "ablehnung") {
    this.statements[index].answer = answer;
  }


  finish() {
    console.log("Antworten:", this.statements);
  }
}
