import { Component } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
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
  email = '';
  password = '';
  error = '';
  submitting = false;

  constructor(private themeService: ThemeToggle, private auth: AuthService, private router : Router ) { }


  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  onSubmit(): void {
    this.error = '';
    this.submitting = true;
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
