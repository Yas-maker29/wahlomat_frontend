// Profilseite des Kandidaten: zeigt Name, E-Mail, Bild + einmaligen Info-Text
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

  // Name + Mail des eingeloggten Kandidaten
  firstName = '';
  lastName = '';
  email = '';

  // Text in der Info-Box
  infoText = '';

  // true = Feld gesperrt, Button wird nicht mehr angezeigt
  infoLocked = false;

  //nur für Anzeige des Profilbildes (Frontend-only)
  profileImage: any = null;

  //Keys für localStorage -> pro User eindeutig
  private infoKeyText = '';
  private infoKeyLocked = '';

  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    // E-Mail aus Login zur Anzeige
    this.email = this.auth.getEmail() || '';
    const userId = this.auth.getId(); // UUID aus LoginAntwort

    //key Suffix pro Nutzer
    const keySuffix = userId || this.email || 'unknown';

    this.infoKeyText = `profil_info_text_${keySuffix}`;
    this.infoKeyLocked = `profil_info_locked_${keySuffix}`;

    // 1) Name aus Backend laden (über Kandidaten-ID)
    if (this.auth.getRolle() === 'KANDIDAT' && userId) {
      this.auth.getKandidatenName().subscribe({
        next: (daten) => {
          this.firstName = daten.vorname;
          this.lastName = daten.nachname;
        },
        error: (err) => {
          console.error('Fehler beim Laden des Kandidaten-Namens', err);
        }
      });
    }

    // 2) Info-Text + Sperr-Status aus localStorage laden
    //   der Text bleibt auch nach einem Refresh erhalten
    // pro Nutzer getrennt
    const storedText = localStorage.getItem(this.infoKeyText);
    const storedLocked = localStorage.getItem(this.infoKeyLocked);

    if (storedText) {
      this.infoText = storedText;
    }
    if (storedLocked === 'true') {
      this.infoLocked = true;
    }
  }

  //Dark/Light Theme
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  //Profilbild nur im Browser nohc
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.profileImage = reader.result;
    };
    reader.readAsDataURL(input.files[0]);
  }

  // Info-Text EINMAL speichern
  saveInfo() {
    // Falls schon gesperrt oder leer -> nichts speichern
    if (this.infoLocked || !this.infoText.trim()) {
      return;
    }

    // lokal im Browser speichern, damit es beim Refresh bleibt
    localStorage.setItem(this.infoKeyText, this.infoText);
    localStorage.setItem(this.infoKeyLocked, 'true');
    this.infoLocked = true; // Button ausblenden, Feld sperren

    this.auth.setzeFreitextEinmalig(this.infoText).subscribe({
      next: () => {
        console.log('Freitext auch im Backend gespeichert.');
      },
      error: (err) => {
        console.error('Fehler beim Speichern im Backend (Frontend bleibt trotzdem gesperrt)', err);
      }
    });
  }
}
