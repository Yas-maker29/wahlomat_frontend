import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  imports: [RouterLink, CommonModule, FormsModule]
})
export class Login {

  // 🔹 Eingabefelder (werden über ngModel gebunden)
  email = '';
  password = '';

  // 🔹 Textmeldungen zur Anzeige oben auf der Seite
  error = '';     // Fehlermeldung (rot)
  success = '';   // Erfolgsmeldung (grün)

  // 🔹 Verhindert mehrfaches Absenden, während Anfrage läuft
  submitting = false;

  constructor(
    private themeService: ThemeToggle, // Steuerung Light/Dark-Mode
    private auth: AuthService,         // Kommunikation mit dem Backend
    private router: Router             // Navigation nach erfolgreichem Login
  ) {}

  // Theme-Umschaltung Dark/Light
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  /**
   * Wird beim Absenden des Formulars ausgelöst.
   * Führt zuerst lokale Validierungen durch,
   * dann Login-Anfrage an das Backend.
   */
  onSubmit(): void {

    // Vor jedem neuen Versuch vorherige Meldungen zurücksetzen
    this.error = '';
    this.success = '';

    // Eingaben trimmen (Leerzeichen am Anfang/Ende entfernen)
    const emailTrimmed = this.email.trim();
    const passwordTrimmed = this.password.trim();

    // -----------------------------------------
    // 🔐 1. Frontend-Pflichtfeldprüfung
    // (Damit keine komplett leeren Daten an die API gehen)
    // -----------------------------------------

    if (!emailTrimmed) {
      this.error = 'Bitte gib deine E-Mail-Adresse ein.';
      return;
    }

    if (!passwordTrimmed) {
      this.error = 'Bitte gib dein Passwort ein.';
      return;
    }

    // 🟡 Ab hier gilt: Anfrage läuft
    this.submitting = true;

    // -----------------------------------------
    // 🔐 2. Login-Anfrage an das Backend
    // -----------------------------------------
    this.auth.login(emailTrimmed, passwordTrimmed).subscribe({

      // Backend hat geantwortet
      next: (antwort) => {

        // ❌ Backend meldet Login fehlgeschlagen
        if (!antwort.ok) {
          this.error = antwort.nachricht || '';
          return;
        }

        // ✅ Login erfolgreich
        this.success = antwort.nachricht || '';
        this.error = '';

        // 🗂️ Login-Daten lokal speichern (z. B. Rolle, Benutzer-ID)
        this.auth.saveLoginInfo(emailTrimmed, antwort.rolle!, antwort.benutzerId);

        // Kleine Verzögerung für visuelles Feedback
        setTimeout(() => {
          this.success = '';

          // Weiterleitung je nach Rolle
          if (antwort.rolle === 'ADMIN') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/profil']);
          }
        }, 1500);
      },

      // ❌ Netzwerkfehler / Fehler vom Backend
      error: (e) => {
        const err = e?.error;
        console.log('Login-Fehler vom Backend:', err);

        // Verschiedene mögliche Fehlerformate des Backends abfangen:

        // Backend sendet { nachricht: "..." }
        if (err && typeof err === 'object' && 'nachricht' in err && err.nachricht) {
          this.error = err.nachricht as string;
          return;
        }

        // Spring Boot Validation Fehler: { errors: [ { defaultMessage: ... } ] }
        if (err && Array.isArray(err.errors) && err.errors.length > 0 && err.errors[0].defaultMessage) {
          this.error = err.errors[0].defaultMessage;
          return;
        }

        // Generischer Fehler: { message: "..." }
        if (err && typeof err === 'object' && 'message' in err && err.message) {
          this.error = err.message as string;
          return;
        }

        // Backend sendet nur Text
        if (typeof err === 'string' && err.trim().length > 0) {
          this.error = err;
          return;
        }

        // Falls gar keine Info
        this.error = '';
      }
    })

      // Egal ob Erfolg oder Fehler → Button wieder aktivieren
      .add(() => {
        this.submitting = false;
      });
  }
}
