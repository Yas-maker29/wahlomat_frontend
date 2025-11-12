import { Component } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ThemeToggle } from '../../../services/theme-toggle';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  imports: [CommonModule, FormsModule, RouterLink]
})
export class Register {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  accessKey = '';
  accessGranted = false;
  error = '';
  success = '';
  submitting = false;

  constructor(
    private themeService: ThemeToggle,
    private auth: AuthService,
    private router: Router
  ) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  checkAccess(): void {
    this.error = '';
    this.auth.verifyAccess(this.accessKey).subscribe({
      next: (res) => {
        this.accessGranted = !!res?.ok;
        if (!this.accessGranted) this.error = res?.meldung || 'Code ungültig';
      },
      error: () => {
        this.error = 'Zugangsprüfung fehlgeschlagen';
        this.accessGranted = false;
      }
    });
  }

  submitRegister(form: NgForm): void {
    if (form.invalid) return;
    this.error = '';
    this.success = '';
    this.submitting = true;

    this.auth.register(this.firstName, this.lastName, this.email, this.password).subscribe({
      next: () => {
        this.success = 'Registrierung erfolgreich';
        setTimeout(() => this.router.navigate(['/login']), 500);
      },
      error: (err) => {
        this.error = err?.error?.nachricht || err?.error || 'Registrierung fehlgeschlagen';
      }
    }).add(() => this.submitting = false);
  }
}
