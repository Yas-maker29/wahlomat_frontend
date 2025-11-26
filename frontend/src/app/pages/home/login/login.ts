import { Component } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
//login komponente: -hält die felder email/password, -sendet beim Submit die Daten an AuthService.login() -sendet fehler bei misserfolg
@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  imports: [RouterLink, CommonModule, FormsModule]
})
export class Login {
  email = '';// wird in login html via ngModel gebunden
  password = '';//dto
  error = '';//platz für fehlermeldung
  submitting = false;


  constructor(
    private themeService: ThemeToggle,
    private auth: AuthService,
    private router: Router // Router  zugefügt für weiterleitung nach login
  ) { }


  //schaltet dark light mode um (css klasse auf <body>)
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

//wird via ngSubmit aus template aufgerufen
  onSubmit(): void {
    this.error = '';
    const emailTrimmed = this.email.trim();
    const passwordTrimmed = this.password.trim();

    //Frontend-Validierung
    if (!emailTrimmed) {
      this.error = 'Bitte gib deine E-Mail-Adresse ein.';
      return;
    }

    if (!passwordTrimmed) {
      this.error = 'Bitte gib dein Passwort ein.';
      return;
    }

    //  E-Mail-Formatprüfung
    const simpleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!simpleEmailRegex.test(emailTrimmed)) {
      this.error = 'Bitte gib eine gültige E-Mail-Adresse ein.';
      return;
    }

    // wenn alles okayRequest schicken
    this.submitting = true;

    //aufruf backend (POST/api/login)
    this.auth.login(emailTrimmed, passwordTrimmed).subscribe({
      next: (antwort) => {//backend antwort wird geprüft wenn ok=false also fehlermeldung anzeigen
        if (!antwort.ok){
          this.error = antwort.nachricht || 'Login fehlgeschlagen';
          return;
        }
        //Login-Infos localStorage speichern
        this.auth.saveLoginInfo(emailTrimmed, antwort.rolle!, antwort.benutzerId);
        if (antwort.rolle === 'ADMIN'){//Routig hängt ab von Benutzerrolle (admin oder kandidat)
          this.router.navigate(['/admin']);}//weiterleitung admin
        else {
          this.router.navigate(['/profil']);//weiterleitung kandidat
        }
      },
      error: (e) => {
        const err = e?.error;

        // wenn Backend nur einen Text schickt → nicht den hässlichen Spring-Text anzeigen
        if (typeof err === 'string') {
          this.error = 'Login fehlgeschlagen. Bitte überprüfe deine Eingaben.';
          return;
        }

        //Backend Objekt liefertdannachricht oder message nehmen
        if (err?.nachricht) {
          this.error = err.nachricht;
          return;
        }

        if (err?.message) {
          this.error = err.message;
          return;
        }

        //generische Meldung
        this.error = 'Login fehlgeschlagen';
      }

    }).add(() => this.submitting = false);
  }


}
