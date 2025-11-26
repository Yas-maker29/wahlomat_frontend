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
  //eingabefelder ngmodel
  email = '';
  password = '';

  //fehlermeldung vom backend
  error = '';

  //erfolgsmeldung also login erfolgreich vom backend
  success = '';

  //button ist deaktiviert wähend login
  submitting = false;

  constructor(
    private themeService: ThemeToggle,
    private auth: AuthService, //backend communic
    private router: Router//navigation
  ) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
//löscht alte mmeldungen vor neuem versuch
  onSubmit(): void {
    this.error = '';
    this.success = '';


    //pflichtfeldprüfung: damit keine leere eingaben an backend gehen
    const emailTrimmed = this.email.trim();
    const passwordTrimmed = this.password.trim();

    // 👉 Nur Pflichtfeld-Prüfungen (dürfen im Frontend bleiben)
    if (!emailTrimmed) {
      this.error = 'Bitte gib deine E-Mail-Adresse ein.';
      return;
    }

    if (!passwordTrimmed) {
      this.error = 'Bitte gib dein Passwort ein.';
      return;
    }

    //post request an api login
    this.submitting = true;

   //reagiert auf anwort oder fehler
    this.auth.login(emailTrimmed, passwordTrimmed).subscribe({

     //backend meldet login fehlgeschlagen und erfolg zeigt erfolgstext an
      next: (antwort) => {
        // 👉 Alles aus dem Backend kommt hier
        if (!antwort.ok) {
          this.error = antwort.nachricht || '';
          return;
        }

        this.success = antwort.nachricht || '';
        this.error = '';


        //lokaler speicher
        //
        this.auth.saveLoginInfo(emailTrimmed, antwort.rolle!, antwort.benutzerId);

        setTimeout(() => {
          this.success = '';
          if (antwort.rolle === 'ADMIN') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/profil']);
          }
        }, 1500);
      },


      //alle fehlermeldungen vom backend
      error: (e) => {
        const err = e?.error;
        console.log('Login-Fehler vom Backend:', err);

        //objekt nachricht
        if (err && typeof err === 'object' && 'nachricht' in err && err.nachricht) {
          this.error = err.nachricht as string;
          return;
        }

        // standard validtaion
        if (err && Array.isArray(err.errors) && err.errors.length > 0 && err.errors[0].defaultMessage) {
          this.error = err.errors[0].defaultMessage;
          return;
        }

        // generisches message feld
        if (err && typeof err === 'object' && 'message' in err && err.message) {
          this.error = err.message as string;
          return;
        }

        //backend gibt nur text zurück
        if (typeof err === 'string' && err.trim().length > 0) {
          this.error = err;
          return;
        }

        //wenn kein klarer fehlertext erkennbar
        this.error = '';
      }
      //submitting wieder auf false egal ob erfolg oder fehler damit button wieder aktiv ist
    }).add(() => {
      this.submitting = false;
    });
  }
}
