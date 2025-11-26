import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profil',
  standalone: true,
  templateUrl: './profil.html',
  styleUrls: ['./profil.scss'],
  imports: [RouterLink, FormsModule, CommonModule]
})
export class ProfilComponent implements OnInit {
//vorname nachname email des eingeloggten kandidat
  firstName = '';
  lastName = '';
  email = '';
//freitext feld
  infoText = '';

  //textfeld gesperrt nur einmal speichern erlaubt
  infoLocked = false;

  //text für meldungen aus dem backend also fehler oder hinweis
  infoMessage = '';

  //profilbild
  profileImage: any = null;
//keys damit jede kandidat eigene werte hat
  private infoKeyText = '';
  private infoKeyLocked = '';

  //
  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService
  ) {}

  //wwird beiladen der seite ausgeführt
  ngOnInit(): void {
    //email und id aus gespeicherten login holen
    this.email = this.auth.getEmail() || '';
    const userId = this.auth.getId();

    //schlüssel für localstorage pro nutzer eindeutig
    const keySuffix = userId || this.email || 'unknown';
    this.infoKeyText = `profil_info_text_${keySuffix}`;
    this.infoKeyLocked = `profil_info_locked_${keySuffix}`;

    // name des kandidaten abrufen
    if (this.auth.getRolle() === 'KANDIDAT' && userId) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        }
      });
    }

    // Freitext aus Backend
    if (userId) {
      this.auth.holeFreitext().subscribe({
        next: (resp: any) => {
          //wenn das backend bereits einen text gespeichert hat ann übernehmen und sperren
          if (resp && resp.ok && resp.freitext) {
            this.infoText = resp.freitext;
            this.infoLocked = true;
            localStorage.setItem(this.infoKeyText, this.infoText);
            localStorage.setItem(this.infoKeyLocked, 'true');
          }
        },
        error: (e) => {
          // 404 = Kein Freitext vorhanden alos ignorieren
          if (e.status === 404) return;
          //fehler vom backend als nachricht anzeigen
          const err = e?.error;
          if (err && typeof err === 'object' && 'message' in err && err.message) {
            this.infoMessage = err.message;
          }
        }
      });
    } else {
      //falls kein user im speicher dann lokale daten anzeigen
      const storedText = localStorage.getItem(this.infoKeyText);
      const storedLocked = localStorage.getItem(this.infoKeyLocked);
      if (storedText) this.infoText = storedText;
      if (storedLocked === 'true') this.infoLocked = true;
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
//profilbild im browser anzeigen
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const reader = new FileReader();
    reader.onload = () => this.profileImage = reader.result;
    reader.readAsDataURL(input.files[0]);
  }
//freitext einmalig speichern
  saveInfo() {
    //alte meldung löschen
    this.infoMessage = '';

    // einzige meldung wenn feld leer ist:
    if (this.infoLocked || !this.infoText.trim()) {
      this.infoMessage = 'Bitte gib einen Infotext ein.';
      return;
    }
//aufruf zum speichern
    this.auth.setzeFreitextEinmalig(this.infoText.trim()).subscribe({
      next: (resp: any) => {
        //erfolg dann ist ok true und der text wird gesperrt
        if (resp && resp.ok) {
          this.infoText = resp.freitext ?? this.infoText;
          this.infoLocked = true;
          localStorage.setItem(this.infoKeyText, this.infoText);
          localStorage.setItem(this.infoKeyLocked, 'true');
        }

        else if (resp && resp.message) {
          this.infoMessage = resp.message;
        }
      },
      error: (e) => {
        //fehleranzeige
        const err = e?.error;
        if (err && typeof err === 'object' && 'message' in err && err.message) {
          this.infoMessage = err.message; // alles direkt vom Backend
        } else if (typeof err === 'string') {
          this.infoMessage = err;
        }
        //409 fehler heisst freitext schon gespeichert also sperren
        if (e.status === 409) {
          this.infoLocked = true;
          localStorage.setItem(this.infoKeyLocked, 'true');
        }
      }
    });
  }
}
