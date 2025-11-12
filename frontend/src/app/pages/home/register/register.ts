import { Component } from '@angular/core';
import { ThemeToggle } from '../../../services/theme-toggle';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  imports: [CommonModule, FormsModule, RouterLink]
})
export class Register {
  firstName: string = '';
  lastName: string = '';
  email: string = '';
  password: string = '';
  accessKey = '';
  accessGranted = false;
  error = '';

  private validKey = 'HTW2025';

  constructor(private themeService: ThemeToggle) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  checkAccess() {
    if (this.accessKey === this.validKey) {
      this.accessGranted = true;
      this.error = '';
    } else {
      this.error = 'Falscher Zugangsschlüssel!';
    }
  }

  submitRegister(form: NgForm) {
    if (form.invalid) return;

    console.log('Registrierung:', this.firstName, this.lastName, this.email, this.password);
  }
}
