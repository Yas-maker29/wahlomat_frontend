// Sie verwaltet die Benutzereingaben, die Ueberpruefung des Zugangscodes und die Registrierung beim Backend.

// Importiert 'Component' von Angular.
import { Component } from '@angular/core';
// Importiert 'RouterLink' fuer Links und 'Router' fuer die Navigation (z.B. nach erfolgreicher Registrierung).
import { RouterLink, Router } from '@angular/router';
// Importiert 'FormsModule' und 'NgForm' fuer die Formularverwaltung.
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
// Importiert den 'ThemeToggle' Service.
import { ThemeToggle } from '../../../services/theme-toggle';
// Importiert den 'AuthService', der die Verbindung zum Backend herstellt. DIES IST DIE WICHTIGSTE VERKNUEPFUNG ZUM BACKEND.
import { AuthService } from '../../../services/auth.service';
// @Component definiert die Metadaten der Komponente
@Component({
// Der HTML-Tag, mit dem diese Komponente in anderen Dateien verwendet wird
  selector: 'app-register',
// Standalone-Komponente
  standalone: true,
// Verknuepfung zur HTML-Datei
  templateUrl: './register.html',
  // Verknuepfung zur SCSS-Datei
  styleUrls: ['./register.scss'],
// Importiert die benoetigten Module
  imports: [CommonModule, FormsModule, RouterLink]
})
// Definition der Komponenten-Klasse.
export class Register {
// Variablen für die Formularfelder
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  accessKey = '';
  // Flag, das anzeigt, ob der Zugangscode erfolgreich ueberprueft wurde.
  accessGranted = false;
// Variablen fuer Fehler, Erfolgsmeldungen und den Submitting-Status.
  accessError = '';    // nur für Zugangsschlüssel
  registerError = '';  // nur für Registrierungsformular
  success = '';
  submitting = false;
  // Der Konstruktor: Injektion der Services 'ThemeToggle', 'AuthService' und 'Router'
  constructor(
    private themeService: ThemeToggle,
    private auth: AuthService,
    private router: Router
  ) {}
// Methode zum Umschalten des Themes
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
  // Methode zur Ueberpruefung des Zugangscodes
  checkAccess(): void {
    this.accessError = ''; // reset
// BACKEND-ANBINDUNG: Ruft die 'verifyAccess'-Methode des 'AuthService' auf
    // Diese Methode sendet den 'accessKey' an den Backend-Endpunkt "/einmalpasswort/pruefen".
    this.auth.verifyAccess(this.accessKey).subscribe({
// Bei Erfolg wird geprueft, ob die Antwort des Backends 'ok' ist.
      // Wenn ja, wird 'accessGranted' auf true gesetzt, was wahrscheinlich das Registrierungsformular freischaltet
      next: (res) => {
        this.accessGranted = !!res?.ok;
        if (!this.accessGranted) this.accessError = res?.meldung || 'Code ungültig';
      },
// Bei einem Fehler wird eine Fehlermeldung gesetzt.
      error: () => {
        this.accessError = 'Zugangsprüfung fehlgeschlagen';
        this.accessGranted = false;
      }
    });
  }
  // Methode fuer die eigentliche Registrierung
  submitRegister(form: NgForm): void {
// Prueft, ob das Formular gueltig ist (z.B. alle Pflichtfelder ausgefuellt).
    if (form.invalid) return;
// Setzt Statusvariablen
    this.registerError = '';
    this.success = '';
    this.submitting = true;
// BACKEND-ANBINDUNG: Ruft die 'register'-Methode des 'AuthService' auf
    // Diese Methode sendet die Benutzerdaten an den Backend-Endpunkt "/registrieren".
    this.auth.register(this.firstName, this.lastName, this.email, this.password).subscribe({

      next: (res: any) => {
        // Prüfe ob das Backend-Objekt eine Nachricht hat
        if (res?.nachricht) {
          // Bei erfolgreicher Registrierung wird eine Erfolgsmeldung gesetzt und nach 0.5 Sekunden zum Login weitergeleitet
          this.success = res.nachricht; // grüne Erfolgsmeldung
        } else if (typeof res === 'string') {
          this.success = res; // Fallback falls String
        } else {
          this.success = 'Registrierung erfolgreich ✔';
        }

        // Optional: nach kurzer Zeit weiterleiten
        setTimeout(() => this.router.navigate(['/login']), 500);
      },
      // Bei einem Fehler (z.B. E-Mail bereits registriert) wird die Fehlermeldung vom Backend uebernommen und angezeigt
      error: (err) => {
        if (err?.error?.nachricht) {
          this.registerError = err.error.nachricht;
        } else if (typeof err?.error === 'string') {
          this.registerError = err.error;
        } else {
          this.registerError = 'Registrierung fehlgeschlagen';
        }
      }
      // Setzt das 'submitting'-Flag zurueck
    }).add(() => this.submitting = false);
  }
}

