import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeToggle {
  private readonly THEME_KEY = 'theme';

  constructor() {
    this.loadTheme();
  }

  toggleTheme(): void {
    const body = document.body;
    const isCurrentlyDark = body.classList.contains('dark-mode');
    const newTheme = isCurrentlyDark ? 'light' : 'dark';

    this.applyTheme(newTheme);
    localStorage.setItem(this.THEME_KEY, newTheme);
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY);

    if (savedTheme) {
      // Der Benutzer hat bereits ein Theme gewählt → verwende das
      this.applyTheme(savedTheme as 'light' | 'dark');
    } else {
      // Kein eigenes Theme gewählt → verwende Systemvoreinstellung
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const systemTheme = systemPrefersDark ? 'dark' : 'light';
      this.applyTheme(systemTheme);
    }
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const body = document.body;

    if (theme === 'dark') {
      body.classList.add('dark-mode');
    } else {
      body.classList.remove('dark-mode');
    }
  }
}
