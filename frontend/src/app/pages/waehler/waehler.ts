import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../service/auth/auth';
import { CommonModule } from '@angular/common';
import {Aussage, AussageService } from '../../service/admin/aussage';

@Component({
  selector: 'app-waehler',
  standalone: true,
  imports: [ FormsModule, CommonModule],
  templateUrl: './waehler.html',
  styleUrls: ['./waehler.scss']
})
export class WaehlerComponent implements OnInit {

  statements: Aussage[] = [];

  constructor(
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

  select(index: number, answer: "zustimmung" | "neutral" | "ablehnung") {
    this.statements[index].answer = answer;
  }


  finish() {
    console.log("Antworten:", this.statements);
  }
}
