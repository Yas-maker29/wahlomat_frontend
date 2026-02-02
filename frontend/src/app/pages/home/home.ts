import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { Fachbereich, FachbereichService } from '../../services/fachbereich.service';
import { WaehlerService } from '../../services/WaehlerService';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements OnInit {

  showPopup = false;
  showInfo = false;

  openInfo() {
    this.showInfo = true;
  }

  closeInfo() {
    this.showInfo = false;
  }


  fachbereiche: Fachbereich[] = [];
  selectedFB: Fachbereich | null = null;

  loading = false;
  errorMsg = '';

  waehlerId: string | null = null;

  private apiUrl = 'http://localhost:8080';

  constructor(
    private fachbereichService: FachbereichService,
    private waehlerService: WaehlerService,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {}

  /**
   *  Admin/Kandidat eingeloggt => Wahl-O-Mat Start gesperrt
   * Wähler (nicht eingeloggt) => darf starten
   */
  get wahlomatGesperrt(): boolean {
    // Sobald eine ID im AuthService existiert, ist jemand (Admin/Kandidat) eingeloggt
    return !!this.authService.getId();

    // Alternative (wenn du lieber über Rolle gehen willst):
    // const rolle = this.authService.getRolle();
    // return rolle === 'ADMIN' || rolle === 'KANDIDAT';
  }

  ngOnInit() {
    //  Wenn Admin/Kandidat eingeloggt ist: keinen Wähler erzeugen
    if (this.wahlomatGesperrt) {
      // Fachbereiche kannst du trotzdem laden, falls du sie auf Home anzeigen willst.
      this.ladeFachbereiche();
      return;
    }

    //  Wähler-Flow wie vorher
    this.waehlerId = this.waehlerService.getWaehlerId();

    if (!this.waehlerId) {
      this.waehlerService.erzeugeNeuenWaehler().subscribe({
        next: (id) => {
          this.waehlerId = id;
          console.log('Wähler-ID in HomeComponent erzeugt:', id);
        },
        error: (err) => console.error('Fehler beim Erzeugen des Wählers:', err)
      });
    }

    this.ladeFachbereiche();
  }

  ladeFachbereiche() {
    this.loading = true;

    this.fachbereichService.getAlleFachbereiche().subscribe({
      next: (data) => {
        this.fachbereiche = data
          .map(fb => {
            // Zahl aus dem Namen ziehen (z.B. "Fachbereich 3 – Informatik")
            const match = fb.name.match(/(\d+)/);
            const nr = match ? Number(match[1]) : null;

            return { ...fb, nummer: nr };
          })
          .filter(fb => fb.nummer !== null && fb.nummer >= 1 && fb.nummer <= 5)
          .sort((a, b) => (a.nummer ?? 0) - (b.nummer ?? 0));

        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Fachbereiche konnten nicht geladen werden';
        this.loading = false;
      }
    });
  }


  openPopup() {
    //  Extra-Schutz: selbst wenn jemand irgendwie klickt, Popup bleibt zu
    if (this.wahlomatGesperrt) return;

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
