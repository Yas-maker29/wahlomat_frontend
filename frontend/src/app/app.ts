import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggle } from './services/theme-toggle';
import { NavbarComponent } from './shared/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('frontend');

  constructor(private themeService: ThemeToggle) {}

  ngOnInit(): void {
    this.themeService.loadTheme();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
