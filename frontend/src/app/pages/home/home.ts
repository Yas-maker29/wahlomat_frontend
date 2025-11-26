import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeToggle } from '../../services/theme-toggle';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [RouterLink]
})
export class Home {
  constructor(private themeService: ThemeToggle) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

}

