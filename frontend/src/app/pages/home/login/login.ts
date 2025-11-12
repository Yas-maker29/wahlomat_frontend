import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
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

  constructor(private themeService: ThemeToggle, private auth: AuthService) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  onSubmit(): void {
    this.error = '';
    this.submitting = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => {},
      error: (e) => this.error = e?.error || 'Login fehlgeschlagen'
    }).add(() => this.submitting = false);
  }
}
