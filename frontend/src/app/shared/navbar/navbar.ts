import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { ThemeToggle } from '../../services/theme-toggle';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html'
})
export class NavbarComponent {
  constructor(
    private themeService: ThemeToggle,
    public auth: AuthService,
    private router: Router
  ) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  rolle(): string | null {
    return this.auth.getRolle(); // nutzt euren LocalStorage
  }

  istKandidat(): boolean {
    return this.rolle() === 'KANDIDAT';
  }

  istAdmin(): boolean {
    return this.rolle() === 'ADMIN';
  }

  istNichtEingeloggt(): boolean {
    return !this.rolle();
  }
}
