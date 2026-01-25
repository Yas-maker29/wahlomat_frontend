// src/app/pages/admin/admin.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeToggle } from '../../services/theme-toggle';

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

  constructor(
    private router: Router,
    private auth: AuthService,
    private themeService: ThemeToggle
  ) {
    this.adminEmail = this.auth.getEmail();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  goToAussagen(): void {
    this.router.navigate(['/admin/aussagen']);
  }

  goToWahllisten(): void {
    this.router.navigate(['/admin/wahllisten']);
  }

  goToKandidaten(): void {
    this.router.navigate(['/admin/kandidaten']);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
