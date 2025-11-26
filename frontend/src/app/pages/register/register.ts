
import { Component } from '@angular/core';

import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';


import { AuthService } from '../../service/auth/auth';


@Component({

  selector: 'app-register',

  standalone: true,

  templateUrl: './register.html',

  styleUrls: ['./register.scss'],

  imports: [CommonModule, FormsModule]
})

export class Register {

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  accessKey = '';

  accessGranted = false;

  accessError = '';    
  registerError = '';  
  success = '';
  submitting = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}



  checkAccess(): void {
    this.accessError = ''; 

    this.auth.verifyAccess(this.accessKey).subscribe({

      next: (res) => {
        this.accessGranted = !!res?.ok;
        if (!this.accessGranted) this.accessError = res?.meldung || 'Code ungültig';
      },

      error: () => {
        this.accessError = 'Zugangsprüfung fehlgeschlagen';
        this.accessGranted = false;
      }
    });
  }


  submitRegister(form: NgForm): void {

    if (form.invalid) return;

    this.registerError = '';
    this.success = '';
    this.submitting = true;


    this.auth.register(this.firstName, this.lastName, this.email, this.password).subscribe({

      next: () => {
        this.success = 'Registrierung erfolgreich';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },

      error: (err) => {
        this.registerError = err?.error?.nachricht || err?.error || 'Registrierung fehlgeschlagen';
      }
    }).add(() => this.submitting = false);
  }
}
