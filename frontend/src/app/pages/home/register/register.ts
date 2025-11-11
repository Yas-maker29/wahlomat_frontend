import { Component } from '@angular/core';
import { ThemeToggle } from '../../../services/theme-toggle';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { NgForm } from '@angular/forms';
@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',  // dein aktuelles HTML
  styleUrls: ['./register.scss'],   // gleiche Styles wie Login
  imports: [CommonModule, FormsModule ,RouterLink]

})

export class Register {


  name: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  accessKey = '';          // für [(ngModel)]
  accessGranted = false;   // zeigt Registrierung an, wenn korrekt
  error = '';              // Fehlermeldung bei falschem Schlüssel

  private validKey = 'HTW2025'; // der richtige Zugangsschlüssel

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
    if (form.invalid) {
      return; // Wenn Felder leer sind, Fehlermeldungen werden automatisch angezeigt
    }

    // Hier kommt der Code für die Registrierung
    console.log('Registrierung:', this.name, this.email, this.password);
  }
}

