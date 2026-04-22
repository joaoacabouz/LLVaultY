import { Injectable, computed } from '@angular/core';
import { signal } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private currentTheme = signal<Theme>('dark');
  
  readonly theme = this.currentTheme.asReadonly();
  readonly isDarkMode = computed(() => this.currentTheme() === 'dark');
  
  constructor() {
    this.loadTheme();
  }
  
  toggleTheme(): void {
    const newTheme = this.currentTheme() === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }
  
  private setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    this.applyTheme(theme);
    this.saveTheme(theme);
  }
  
  private applyTheme(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }
  
  private saveTheme(theme: Theme): void {
    localStorage.setItem('vault-theme', theme);
  }
  
  private loadTheme(): void {
    const saved = localStorage.getItem('vault-theme') as Theme | null;
    if (saved && (saved === 'dark' || saved === 'light')) {
      this.setTheme(saved);
    } else {
      this.setTheme('dark');
    }
  }
}
