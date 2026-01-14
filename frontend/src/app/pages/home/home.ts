import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { Fachbereich, FachbereichService } from '../../services/fachbereich.service';
import { WaehlerService } from '../../services/WaehlerService'; //  importieren

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements OnInit {

  showPopup = false;

  fachbereiche: Fachbereich[] = [];
  selectedFB: Fachbereich | null = null;

  loading = false;
  errorMsg = '';

  waehlerId: string | null = null; // ✅ Property deklarieren

  private apiUrl = 'http://localhost:8080';

  constructor(
    private fachbereichService: FachbereichService,
    private waehlerService: WaehlerService, // ✅ Service injizieren
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.waehlerId = this.waehlerService.getWaehlerId();

    if (!this.waehlerId) {
      // Wenn noch keine ID existiert, erzeugen
      this.waehlerService.erzeugeNeuenWaehler().subscribe({
        next: (id) => {
          this.waehlerId = id;
          console.log("Wähler-ID in HomeComponent erzeugt:", id);
        },
        error: (err) => console.error("Fehler beim Erzeugen des Wählers:", err)
      });
    }

    this.ladeFachbereiche();
  }


  ladeFachbereiche() {
    this.loading = true;

    this.fachbereichService.getAlleFachbereiche().subscribe({
      next: (data) => {
        this.fachbereiche = data;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Fachbereiche konnten nicht geladen werden';
        this.loading = false;
      }
    });
  }

  openPopup() {
    this.showPopup = true;
  }

  closePopup() {
    this.showPopup = false;
    this.selectedFB = null;
  }

  selectFB(fb: Fachbereich) {
    this.selectedFB = fb;
  }

  weiter() {
    if (!this.selectedFB || !this.waehlerId) {
      this.errorMsg = 'Bitte Fachbereich auswählen und Wähler-ID vorhanden sein';
      return;
    }

    const fachbereichId = this.selectedFB.id;

    this.http.post(
      `${this.apiUrl}/waehler/${this.waehlerId}/fachbereich`,
      null,
      { params: { fachbereichId } }
    ).subscribe({
      next: () => this.router.navigate(['/waehler']),
      error: () => this.errorMsg = 'Speichern des Fachbereichs fehlgeschlagen'
    });
  }


}
