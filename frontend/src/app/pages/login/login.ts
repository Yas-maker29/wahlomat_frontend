import { Component } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../service/auth/auth';
//login komponente: -hält die felder email/password, -sendet beim Submit die Daten an AuthService.login() -sendet fehler bei misserfolg
@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  imports: [RouterLink, CommonModule, FormsModule]
})
export class Login {
  email = '';
  password = '';
  error = '';
  submitting = false;


  constructor(
    private auth: AuthService,
    private router: Router 
  ) { }






  onSubmit(): void {
    this.error = '';
    const emailTrimmed = this.email.trim();
    const passwordTrimmed = this.password.trim();


    if (!emailTrimmed) {
      this.error = 'Bitte gib deine E-Mail-Adresse ein.';
      return;
    }

    if (!passwordTrimmed) {
      this.error = 'Bitte gib dein Passwort ein.';
      return;
    }


    const simpleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!simpleEmailRegex.test(emailTrimmed)) {
      this.error = 'Bitte gib eine gültige E-Mail-Adresse ein.';
      return;
    }


    this.submitting = true;


    this.auth.login(emailTrimmed, passwordTrimmed).subscribe({
      next: (antwort) => {
        if (!antwort.ok){
          this.error = antwort.nachricht || 'Login fehlgeschlagen';
          return;
        }

        this.auth.saveLoginInfo(emailTrimmed, antwort.rolle!, antwort.benutzerId);
        if (antwort.rolle === 'ADMIN'){
          this.router.navigate(['/admin']);}
        else {
          this.router.navigate(['/profil']);
        }
      },
      error: (e) => {
        const err = e?.error;


        if (typeof err === 'string') {
          this.error = 'Login fehlgeschlagen. Bitte überprüfe deine Eingaben.';
          return;
        }

        if (err?.nachricht) {
          this.error = err.nachricht;
          return;
        }

        if (err?.message) {
          this.error = err.message;
          return;
        }


        this.error = 'Login fehlgeschlagen';
      }

    }).add(() => this.submitting = false);
  }


}
