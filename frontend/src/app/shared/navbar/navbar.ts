import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html'
})
export class NavbarComponent {
  isMenuOpen = false;

  constructor(
    public auth: AuthService,
    private router: Router
  ) {}

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  rolle(): string | null {
    return this.auth.getRolle();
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
