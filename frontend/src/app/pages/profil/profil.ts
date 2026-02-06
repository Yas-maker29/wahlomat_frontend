// Angular Basis-Imports
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

// Services fuer Theme, Authentifizierung und Fachbereiche
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { FachbereichService, Fachbereich } from '../../services/fachbereich.service';

// Angular Router und Common Module
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

// Angular Material Module fuer Auswahlfelder
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

@Component({
  selector: 'app-profil',
  standalone: true,
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss'],
  // Benoetigte Module fuer dieses Standalone-Component
  imports: [
    RouterLink,
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule
  ]
})
export class ProfilComponent implements OnInit {

  // =========================
  // Grundlegende Profildaten
  // =========================
  firstName = '';
  lastName = '';
  email = '';

  // Studiengang und Matrikelnummer
  studiengang: string | null = null;
  matrikelnummer: string | null = null;

  // =========================
  // Fachbereichsdaten
  // =========================
  fachbereiche: Fachbereich[] = [];
  ausgewaehlterFachbereich: Fachbereich | null = null;
  fachbereichGespeichert = false;

  // Vergleichsfunktion fuer mat-select
  compareFb = (a: Fachbereich | null, b: Fachbereich | null) =>
    a?.id === b?.id;

  // =========================
  // Eingabefelder fuer Inline-Edit
  // =========================
  studiengangInput = '';
  matrikelnummerInput = '';

  // LocalStorage Keys
  private studiengangKey = '';
  private matrikelKey = '';

  // Status fuer Bearbeitungsmodus
  isEditingStudiengang = false;
  isEditingMatrikelnummer = false;

  // Vorherige Werte fuer Abbrechen
  private prevStudiengangInput = '';
  private prevMatrikelnummerInput = '';

  // =========================
  // Infotext und Profilbild
  // =========================
  infoText = '';
  infoLocked = false;
  infoMessage = '';
  profileImage: any = null;

  // LocalStorage Keys fuer Info und Fachbereich
  private infoKeyText = '';
  private infoKeyLocked = '';
  private fachbereichKey = '';

  // Temporarer Speicher fuer Fachbereich vor Bestatigung
  private tempFachbereich: Fachbereich | null = null;

  // =========================
  // Konstruktor mit Services
  // =========================
  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService,
    private fachbereichService: FachbereichService
  ) {}

  // =========================
  // Initialisierung der Komponente
  // =========================
  ngOnInit(): void {
    // Email aus AuthService laden
    this.email = this.auth.getEmail() || '';
    const userId = this.auth.getId();

    // Schluessel fuer LocalStorage eindeutig machen
    const keySuffix = userId || this.email || 'unknown';
    this.infoKeyText = `profil_info_text_${keySuffix}`;
    this.infoKeyLocked = `profil_info_locked_${keySuffix}`;
    this.fachbereichKey = `profil_fachbereich_${keySuffix}`;

    // Studiengang und Matrikelnummer Keys
    this.studiengangKey = `profil_studiengang_${keySuffix}`;
    this.matrikelKey = `profil_matrikelnummer_${keySuffix}`;

    // =========================
    // LocalStorage laden
    // =========================
    const storedStudiengang = localStorage.getItem(this.studiengangKey);
    if (storedStudiengang) {
      this.studiengang = storedStudiengang;
      this.studiengangInput = storedStudiengang;
    }

    const storedMatrikel = localStorage.getItem(this.matrikelKey);
    if (storedMatrikel) {
      this.matrikelnummer = storedMatrikel;
      this.matrikelnummerInput = storedMatrikel;
    }

    // =========================
    // Backend Daten laden
    // =========================
    if (userId) {

      // Studiengang vom Backend holen
      this.auth.getStudiengang(userId).subscribe({
        next: (resp: any) => {
          if (resp?.ok) {
            this.studiengang = resp.studiengang ?? null;
            this.studiengangInput = this.studiengang ?? '';
            if (this.studiengang) {
              localStorage.setItem(this.studiengangKey, this.studiengang);
            }
          }
        }
      });

      // Matrikelnummer vom Backend holen
      this.auth.getMatrikelnummer(userId).subscribe({
        next: (resp: any) => {
          if (resp?.ok) {
            this.matrikelnummer = resp.matrikelnummer ?? null;
            this.matrikelnummerInput = this.matrikelnummer ?? '';
            if (this.matrikelnummer) {
              localStorage.setItem(this.matrikelKey, this.matrikelnummer);
            }
          }
        }
      });
    }

    // Kandidatenname laden
    if (this.auth.getRolle() === 'KANDIDAT' && userId) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        }
      });
    }

    // =========================
    // Infotext und Profilbild
    // =========================
    if (userId) {

      // Infotext laden
      this.auth.holeFreitext().subscribe({
        next: (resp: any) => {
          if (resp && resp.ok && resp.freitext) {
            this.infoText = resp.freitext;
            this.infoLocked = true;
            localStorage.setItem(this.infoKeyText, this.infoText);
            localStorage.setItem(this.infoKeyLocked, 'true');
          }
        }
      });

      // Profilbild laden
      this.auth.getProfilImage().subscribe({
        next: (resp: any) => {
          if (resp && resp.ok && resp.url) {
            this.profileImage = resp.url;
          }
        }
      });

    } else {
      // Fallback fuer nicht eingeloggte Nutzer
      const storedText = localStorage.getItem(this.infoKeyText);
      const storedLocked = localStorage.getItem(this.infoKeyLocked);
      if (storedText) this.infoText = storedText;
      if (storedLocked === 'true') this.infoLocked = true;
    }

    // Fachbereiche laden
    this.ladeFachbereiche();
  }

  // =========================
  // Theme wechseln
  // =========================
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  // =========================
  // Profilbild hochladen
  // =========================
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.auth.uploadProfilImage(input.files[0]).subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.auth.getProfilImage().subscribe({
            next: (newResp: any) => {
              if (newResp && newResp.ok && newResp.url) {
                this.profileImage = newResp.url;
              }
            }
          });
        }
      }
    });
  }

  // =========================
  // Infotext speichern
  // =========================
  saveInfo() {
    if (this.infoLocked || !this.infoText.trim()) {
      this.infoMessage = 'Bitte gib einen Infotext ein.';
      return;
    }

    this.auth.setzeFreitextEinmalig(this.infoText.trim()).subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.infoLocked = true;
          localStorage.setItem(this.infoKeyLocked, 'true');
        }
      }
    });
  }

  // =========================
  // Profilbild loeschen
  // =========================
  deleteImage(): void {
    this.auth.deleteProfilImage().subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.profileImage = null;
          const fileInput = document.getElementById('fileInput') as HTMLInputElement;
          if (fileInput) fileInput.value = '';
        }
      }
    });
  }

  // =========================
  // Inline Edit Studiengang
  // =========================
  beginEditStudiengang() {
    this.isEditingStudiengang = true;
    this.prevStudiengangInput = this.studiengangInput;
    this.studiengangInput = this.studiengang ?? '';
  }

  cancelEditStudiengang() {
    this.isEditingStudiengang = false;
    this.studiengangInput = this.prevStudiengangInput;
  }

  saveStudiengang() {
    const value = this.studiengangInput.trim();
    if (!value) return;

    const userId = this.auth.getId();
    if (!userId) return;

    this.studiengang = value;
    localStorage.setItem(this.studiengangKey, value);

    this.auth.setStudiengang(userId, value).subscribe({
      next: () => this.isEditingStudiengang = false
    });
  }

  // =========================
  // Inline Edit Matrikelnummer
  // =========================
  beginEditMatrikelnummer() {
    this.isEditingMatrikelnummer = true;
    this.prevMatrikelnummerInput = this.matrikelnummerInput;
    this.matrikelnummerInput = this.matrikelnummer ?? '';
  }

  cancelEditMatrikelnummer() {
    this.isEditingMatrikelnummer = false;
    this.matrikelnummerInput = this.prevMatrikelnummerInput;
  }

  saveMatrikelnummer() {
    const value = this.matrikelnummerInput.trim();
    if (!value) return;

    const userId = this.auth.getId();
    if (!userId) return;

    this.matrikelnummer = value;
    localStorage.setItem(this.matrikelKey, value);

    this.auth.setMatrikelnummer(userId, value).subscribe({
      next: () => this.isEditingMatrikelnummer = false
    });
  }

  // =========================
  // Fachbereiche laden
  // =========================
  ladeFachbereiche(): void {
    this.fachbereichService.getAlleFachbereiche().subscribe({
      next: (daten) => {
        this.fachbereiche = (daten ?? []).slice().sort((a, b) => {
          const na = parseInt(String(a.name).match(/\d+/)?.[0] ?? '0', 10);
          const nb = parseInt(String(b.name).match(/\d+/)?.[0] ?? '0', 10);
          return na - nb;
        });

        this.ladeGespeichertenFachbereich();
      }
    });
  }

  // Gespeicherten Fachbereich aus Backend laden
  ladeGespeichertenFachbereich(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId) return;

    this.auth.getFachbereich(kandidatId).subscribe({
      next: (res: any) => {
        if (res?.fachbereichId) {
          this.fachbereichGespeichert = true;
          this.ausgewaehlterFachbereich =
            this.fachbereiche.find(f => f.id === res.fachbereichId) ?? null;
        }
      }
    });
  }

  // Fachbereich speichern
  speichereFachbereich(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId || !this.ausgewaehlterFachbereich) return;

    this.auth.setFachbereich(kandidatId, this.ausgewaehlterFachbereich.id)
      .subscribe({
        next: () => this.fachbereichGespeichert = true
      });
  }

  // Auswahl eines Fachbereiches
  onFachbereichSelected(event: any): void {
    if (!this.fachbereichGespeichert) {
      this.tempFachbereich = event.value;
      this.openSaveConfirm('fachbereich');
    }
  }

  // =========================
  // Confirm Modal Logik
  // =========================
  showSaveConfirm = false;
  confirmText = 'Speichern?';

  private pendingSaveAction:
    'studiengang' | 'matrikelnummer' | 'info' | 'fachbereich' | null = null;

  openSaveConfirm(action: 'studiengang' | 'matrikelnummer' | 'info' | 'fachbereich') {
    this.pendingSaveAction = action;
    this.confirmText =
      action === 'studiengang' ? 'Studiengang speichern?' :
        action === 'matrikelnummer' ? 'Matrikelnummer speichern?' :
          action === 'info' ? 'Info speichern?' :
            'Fachbereich speichern?';

    this.showSaveConfirm = true;
  }

  cancelSaveConfirm() {
    if (this.pendingSaveAction === 'fachbereich') {
      this.ausgewaehlterFachbereich = null;
      this.tempFachbereich = null;
    }
    this.pendingSaveAction = null;
    this.showSaveConfirm = false;
  }

  confirmSave() {
    const action = this.pendingSaveAction;
    this.pendingSaveAction = null;
    this.showSaveConfirm = false;

    if (action === 'studiengang') this.saveStudiengang();
    if (action === 'matrikelnummer') this.saveMatrikelnummer();
    if (action === 'info') this.saveInfo();
    if (action === 'fachbereich' && this.tempFachbereich) {
      this.ausgewaehlterFachbereich = this.tempFachbereich;
      this.tempFachbereich = null;
      this.speichereFachbereich();
    }
  }

  // =========================
  // Navigation und Popups
  // =========================
  showFbPopup = false;
  fbPopupText =
    'Wähle deinen Fachbereich im Profil aus bevor du dich in Wahllisten einträgst.';

  showWahllistePopup = false;
  wahllistePopupText =
    'Trage dich in deine Wahllisten ein bevor du die Aussagen bewertest!';

  onWahllisteVerwaltenClick(event: MouseEvent): void {
    if (!this.ausgewaehlterFachbereich || !this.fachbereichGespeichert) {
      event.preventDefault();
      event.stopPropagation();
      this.showFbPopup = true;
    }
  }

  closeFbPopup(): void {
    this.showFbPopup = false;
  }

  onAussagenBewertenClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    const kandidatId = this.auth.getId();
    if (!kandidatId) {
      window.location.href = '/login';
      return;
    }

    this.auth.kandidatHatWahlliste(kandidatId).subscribe({
      next: (res) => {
        if (res?.hatWahlliste) {
          window.location.href = '/voting';
        } else {
          this.showWahllistePopup = true;
        }
      },
      error: () => this.showWahllistePopup = true
    });
  }

  closeWahllistePopup(): void {
    this.showWahllistePopup = false;
  }
}
