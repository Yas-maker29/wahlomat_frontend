import { Component } from '@angular/core';
import { ThemeToggle } from '../../../service/themes/theme-toggle';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  constructor(private themeService: ThemeToggle) {}
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
