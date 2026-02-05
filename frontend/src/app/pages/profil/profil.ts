import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FachbereichService, Fachbereich } from '../../services/fachbereich.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';



@Component({
  selector: 'app-profil',
  standalone: true,
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss'],
  imports: [RouterLink, FormsModule, CommonModule, MatFormFieldModule, MatSelectModule, MatOptionModule]
})
export class ProfilComponent implements OnInit {
  firstName = '';
  lastName = '';
  email = '';
  studiengang: string | null = null;
  matrikelnummer: string | null = null;
  fachbereiche: Fachbereich[] = [];
  ausgewaehlterFachbereich: Fachbereich | null = null;
  fachbereichGespeichert = false;
  compareFb = (a: Fachbereich | null, b: Fachbereich | null) =>
    a?.id === b?.id;

  studiengangInput = '';
  matrikelnummerInput = '';

  private studiengangKey = '';
  private matrikelKey = '';

  isEditingStudiengang = false;
  isEditingMatrikelnummer = false;

  private prevStudiengangInput = '';
  private prevMatrikelnummerInput = '';

  infoText = '';
  infoLocked = false;
  infoMessage = '';
  profileImage: any = null;

  private infoKeyText = '';
  private infoKeyLocked = '';
  private fachbereichKey = '';

  // Temporärer Speicher für Fachbereich-Auswahl vor Bestätigung
  private tempFachbereich: Fachbereich | null = null;

  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService,
    private fachbereichService: FachbereichService
  ) {
  }

  ngOnInit(): void {
    this.email = this.auth.getEmail() || '';
    const userId = this.auth.getId();

    const keySuffix = userId || this.email || 'unknown';
    this.infoKeyText = `profil_info_text_${keySuffix}`;
    this.infoKeyLocked = `profil_info_locked_${keySuffix}`;
    this.fachbereichKey = `profil_fachbereich_${keySuffix}`;
    // ===== Studiengang & Matrikelnummer aus localStorage =====
    this.studiengangKey = `profil_studiengang_${keySuffix}`;
    this.matrikelKey = `profil_matrikelnummer_${keySuffix}`;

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

    if (userId) {
      // Studiengang aus Backend laden
      this.auth.getStudiengang(userId).subscribe({
        next: (resp: any) => {
          if (resp?.ok) {
            this.studiengang = resp.studiengang ?? null;
            this.studiengangInput = this.studiengang ?? '';
            if (this.studiengang) {
              localStorage.setItem(this.studiengangKey, this.studiengang);
            }
          }
        },
        error: () => {
        }
      });

      // Matrikelnummer aus Backend laden
      this.auth.getMatrikelnummer(userId).subscribe({
        next: (resp: any) => {
          if (resp?.ok) {
            this.matrikelnummer = resp.matrikelnummer ?? null;
            this.matrikelnummerInput = this.matrikelnummer ?? '';
            if (this.matrikelnummer) {
              localStorage.setItem(this.matrikelKey, this.matrikelnummer);
            }
          }
        },
        error: () => {
        }
      });
    }

    if (this.auth.getRolle() === 'KANDIDAT' && userId) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        }
      });
    }

    if (userId) {
      this.auth.holeFreitext().subscribe({
        next: (resp: any) => {
          if (resp && resp.ok && resp.freitext) {
            this.infoText = resp.freitext;
            this.infoLocked = true;
            localStorage.setItem(this.infoKeyText, this.infoText);
            localStorage.setItem(this.infoKeyLocked, 'true');
          }
        },
        error: (e) => {
          if (e.status === 404) return;
          const err = e?.error;
          if (err && typeof err === 'object' && 'message' in err && err.message) {
            this.infoMessage = err.message;
          }
        }
      });

      this.auth.getProfilImage().subscribe({
        next: (resp: any) => {
          console.log('Profil Image Response:', resp);
          if (resp && resp.ok && resp.url) {
            console.log('Setting profileImage to:', resp.url);
            this.profileImage = resp.url;
          } else {
            console.log('Profile image response not OK or missing URL');
          }
        },
        error: (err) => {
          console.error('Error loading profile image:', err);
        }
      })
    } else {
      const storedText = localStorage.getItem(this.infoKeyText);
      const storedLocked = localStorage.getItem(this.infoKeyLocked);
      if (storedText) this.infoText = storedText;
      if (storedLocked === 'true') this.infoLocked = true;
    }

    this.ladeFachbereiche();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const reader = new FileReader();
    reader.readAsDataURL(input.files[0]);

    this.auth.uploadProfilImage(input.files[0]).subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.auth.getProfilImage().subscribe({
            next: (newResp: any) => {
              if (newResp && newResp.ok && newResp.url) {
                this.profileImage = newResp.url;
              }
            },
            error: (err) => {
              this.infoMessage = err.message;
            }
          })
        }
      },
      error: (e) => {
        const err = e?.error;
        if (err && typeof err === 'object' && 'message' in err && err.message) {
          this.infoMessage = err.message;
        }
      }
    });
  }

  saveInfo() {
    this.infoMessage = '';

    if (this.infoLocked || !this.infoText.trim()) {
      this.infoMessage = 'Bitte gib einen Infotext ein.';
      return;
    }

    this.auth.setzeFreitextEinmalig(this.infoText.trim()).subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.infoText = resp.freitext ?? this.infoText;
          this.infoLocked = true;
          localStorage.setItem(this.infoKeyText, this.infoText);
          localStorage.setItem(this.infoKeyLocked, 'true');
        } else if (resp && resp.message) {
          this.infoMessage = resp.message;
        }
      },
      error: (e) => {
        const err = e?.error;
        if (err && typeof err === 'object' && 'message' in err && err.message) {
          this.infoMessage = err.message;
        } else if (typeof err === 'string') {
          this.infoMessage = err;
        }
        if (e.status === 409) {
          this.infoLocked = true;
          localStorage.setItem(this.infoKeyLocked, 'true');
        }
      }
    });
  }

  deleteImage(): void {
    this.auth.deleteProfilImage().subscribe({
      next: (resp: any) => {
        if (resp && resp.ok) {
          this.profileImage = null;
          const fileInput = document.getElementById('fileInput') as HTMLInputElement;
          if (fileInput) {
            fileInput.value = '';
          }
        } else {
          this.infoMessage = resp.message;
        }
      }
    });
  }

  // Inline Edit: Studiengang
  beginEditStudiengang() {
    this.isEditingStudiengang = true;
    this.prevStudiengangInput = this.studiengangInput;
    this.studiengangInput = this.studiengang ?? this.studiengangInput ?? '';
  }

  cancelEditStudiengang() {
    this.isEditingStudiengang = false;
    this.studiengangInput = this.prevStudiengangInput;
  }

  saveStudiengang() {
    const value = (this.studiengangInput || '').trim();
    if (!value) {
      this.cancelEditStudiengang();
      return;
    }

    const userId = this.auth.getId();
    if (!userId) {
      alert('Nicht eingeloggt: Kandidaten-ID fehlt.');
      this.cancelEditStudiengang();
      return;
    }

    // UI sofort + local cache
    this.studiengang = value;
    this.studiengangInput = value;
    localStorage.setItem(this.studiengangKey, value);

    // Backend speichern
    this.auth.setStudiengang(userId, value).subscribe({
      next: () => {
        this.isEditingStudiengang = false;
      },
      error: (e) => {
        console.error(e);
        alert(e?.error?.message ?? 'Studiengang konnte nicht gespeichert werden.');
        this.isEditingStudiengang = false;
      }
    });
  }

  //  Inline Edit: Matrikelnummer
  beginEditMatrikelnummer() {
    this.isEditingMatrikelnummer = true;
    this.prevMatrikelnummerInput = this.matrikelnummerInput;
    this.matrikelnummerInput =
      this.matrikelnummer ?? this.matrikelnummerInput ?? '';
  }

  cancelEditMatrikelnummer() {
    this.isEditingMatrikelnummer = false;
    this.matrikelnummerInput = this.prevMatrikelnummerInput;
  }

  saveMatrikelnummer() {
    const value = (this.matrikelnummerInput || '').trim();
    if (!value) {
      this.cancelEditMatrikelnummer();
      return;
    }

    const userId = this.auth.getId();
    if (!userId) {
      alert('Nicht eingeloggt: Kandidaten-ID fehlt.');
      this.cancelEditMatrikelnummer();
      return;
    }

    // UI sofort + local cache
    this.matrikelnummer = value;
    this.matrikelnummerInput = value;
    localStorage.setItem(this.matrikelKey, value);

    // Backend speichern
    this.auth.setMatrikelnummer(userId, value).subscribe({
      next: () => {
        this.isEditingMatrikelnummer = false;
      },
      error: (e) => {
        console.error(e);
        alert(e?.error?.message ?? 'Matrikelnummer konnte nicht gespeichert werden.');
        this.isEditingMatrikelnummer = false;
      }
    });
  }

  ladeFachbereiche(): void {
    this.fachbereichService.getAlleFachbereiche().subscribe({
      next: (daten) => {
        this.fachbereiche = (daten ?? [])
          .slice()
          .sort((a, b) => {
            // versucht führende Zahl aus "1 - ..." / "FB 1" / "1" zu ziehen
            const na = parseInt(String(a.name).match(/\d+/)?.[0] ?? '0', 10);
            const nb = parseInt(String(b.name).match(/\d+/)?.[0] ?? '0', 10);
            return na - nb;
          });

        // wichtig: erst NACH dem Laden kannst du den gespeicherten FB korrekt matchen
        this.ladeGespeichertenFachbereich();
      },
      error: (err) => console.error('Fehler beim Laden der Fachbereiche', err)
    });
  }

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
      },
      error: () => {
        // wenn noch nichts gespeichert → ignorieren
      }
    });
  }

  speichereFachbereich(): void {
    const kandidatId = this.auth.getId();
    if (!kandidatId || !this.ausgewaehlterFachbereich) return;

    this.auth.setFachbereich(kandidatId, this.ausgewaehlterFachbereich.id)
      .subscribe({
        next: () => this.fachbereichGespeichert = true,
        error: err => console.error('Speichern fehlgeschlagen', err)
      });
  }

  // Neue Methode: Wird aufgerufen, wenn ein Fachbereich ausgewählt wird
  onFachbereichSelected(event: any): void {
    if (!this.fachbereichGespeichert) {
      // Temporären Fachbereich speichern
      this.tempFachbereich = event.value;
      // Modal öffnen
      this.openSaveConfirm('fachbereich');
    }
  }

  // ===== Confirm Modal (für Speichern/Abbrechen) =====
  showSaveConfirm = false;
  confirmText = 'Speichern?';

  private pendingSaveAction: 'studiengang' | 'matrikelnummer' | 'info' | 'fachbereich' | null = null;

  openSaveConfirm(action: 'studiengang' | 'matrikelnummer' | 'info' | 'fachbereich') {
    this.pendingSaveAction = action;

    switch (action) {
      case 'studiengang':
        this.confirmText = 'Studiengang speichern?';
        break;
      case 'matrikelnummer':
        this.confirmText = 'Matrikelnummer speichern?';
        break;
      case 'info':
        this.confirmText = 'Info speichern?';
        break;
      case 'fachbereich':
        this.confirmText = 'Fachbereich speichern?';
        break;
    }

    this.showSaveConfirm = true;
  }

  cancelSaveConfirm() {
    // Wenn es sich um Fachbereich handelt und noch nicht gespeichert wurde
    if (this.pendingSaveAction === 'fachbereich' && !this.fachbereichGespeichert) {
      // Auswahl zurücksetzen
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

    if (!action) return;

    // je nach Aktion die passende Save-Methode ausführen
    if (action === 'studiengang') this.saveStudiengang();
    if (action === 'matrikelnummer') this.saveMatrikelnummer();
    if (action === 'info') this.saveInfo();
    if (action === 'fachbereich') {
      // Temporären Fachbereich übernehmen und speichern
      if (this.tempFachbereich) {
        this.ausgewaehlterFachbereich = this.tempFachbereich;
        this.tempFachbereich = null;
        this.speichereFachbereich();
      }
    }
  }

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
      (event as any).stopImmediatePropagation?.();
      this.showFbPopup = true;
    }
  }

  closeFbPopup(): void {
    this.showFbPopup = false;
  }

  onAussagenBewertenClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    (event as any).stopImmediatePropagation?.();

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
      error: () => {
        this.showWahllistePopup = true;
      }
    });
  }

  closeWahllistePopup(): void {
    this.showWahllistePopup = false;
  }

}
