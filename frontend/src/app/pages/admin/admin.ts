import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../service/auth/auth'; // NEU: AuthService importieren

@Component({

  selector: 'app-admin',

  standalone: true,
  imports: [CommonModule, RouterModule],

  templateUrl: './admin.html',

  styleUrls: ['./admin.scss']
})

export class Admin {

  adminEmail: string | null = null;

  adminName: string = 'Admin';


  constructor(private router: Router,
              private auth: AuthService,
              ) {
 
    this.adminEmail = this.auth.getEmail();

  }


  goToAussagen(): void {
    this.router.navigate(['/admin/aussagen']);
  }
}
