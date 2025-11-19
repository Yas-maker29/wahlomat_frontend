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
    private router: Router
  ) { }


  //schaltet dark light mode um (css klasse auf <body>)
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

//wird via ngSubmit aus template aufgerufen
  onSubmit(): void {
    this.error = '';
    this.submitting = true;
    //aufruf ans backend (POST/api/login)
    this.auth.login(this.email, this.password).subscribe({
      next: (antwort) => {
        if (!antwort.ok){
          this.error = antwort.nachricht||'Login fehlgeschlagen';
          return;
        }

        this.auth.saveLoginInfo(this.email, antwort.rolle!, antwort.benutzerId);
        if (antwort.rolle==='ADMIN'){
          this.router.navigate(['/admin']);}
        else {
          this.router.navigate(['/profil']);
        }
      },
      error: (e) => this.error = e?.error || 'Login fehlgeschlagen'
    }).add(() => this.submitting = false);
  }
}
