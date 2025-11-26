import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggle } from './services/theme-toggle';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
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
