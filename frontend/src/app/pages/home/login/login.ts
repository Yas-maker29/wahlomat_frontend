import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeToggle } from '../../../services/theme-toggle';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  imports: [RouterLink]
})
export class Login {
  constructor(private themeService: ThemeToggle) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
