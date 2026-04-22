import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VaultService } from '../vault.service';
import { AppConfig } from '../config';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-box">
        <div class="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h1>{{ AppConfig.appName }}</h1>
        <p class="subtitle">{{ AppConfig.description }}</p>
        
        <form (ngSubmit)="onLogin()">
          <div class="form-group">
            <label for="password">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Master Password
            </label>
            <input 
              type="password" 
              id="password" 
              name="password"
              [(ngModel)]="password" 
              placeholder="Enter your master password"
              required
            >
          </div>
          
          <button type="submit" [disabled]="isLoading" class="btn-primary">
            <svg *ngIf="!isLoading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <span *ngIf="isLoading">Unlocking...</span>
            <span *ngIf="!isLoading">Unlock Vault</span>
          </button>
          
          <p *ngIf="errorMessage" class="error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {{ errorMessage }}
          </p>
        </form>
        
        <p class="info">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          All data is encrypted with AES-256-GCM before storage.
        </p>
      </div>
    </div>
  `,
  styles: `
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%);
      position: relative;
    }
    
    .login-box {
      background: var(--bg-card);
      padding: 2.5rem;
      border-radius: 16px;
      box-shadow: 0 20px 60px var(--shadow);
      width: 100%;
      max-width: 420px;
      border: 1px solid var(--border-color);
    }
    
    .logo {
      display: flex;
      justify-content: center;
      margin-bottom: 1rem;
    }
    
    .logo svg {
      width: 48px;
      height: 48px;
      color: var(--accent-primary);
    }
    
    h1 {
      margin: 0 0 0.5rem 0;
      color: var(--text-primary);
      font-size: 2rem;
      text-align: center;
      font-weight: 700;
    }
    
    .subtitle {
      text-align: center;
      color: var(--text-secondary);
      margin-bottom: 2rem;
      font-size: 0.95rem;
    }
    
    .form-group {
      margin-bottom: 1.5rem;
    }
    
    label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
      font-weight: 500;
      font-size: 0.9rem;
    }
    
    label svg {
      width: 18px;
      height: 18px;
      color: var(--text-secondary);
    }
    
    input {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid var(--border-color);
      border-radius: 10px;
      font-size: 1rem;
      box-sizing: border-box;
      transition: all 0.3s;
      background: var(--input-bg);
      color: var(--text-primary);
    }
    
    input:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    input::placeholder {
      color: var(--text-secondary);
    }
    
    .btn-primary {
      width: 100%;
      padding: 0.875rem;
      background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    
    .btn-primary svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
    }
    
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .error {
      color: var(--error);
      text-align: center;
      margin-top: 1rem;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    
    .error svg {
      width: 18px;
      height: 18px;
    }
    
    .info {
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-top: 1.5rem;
    }
    
    .info svg {
      width: 16px;
      height: 16px;
      display: inline-block;
      vertical-align: middle;
      margin-right: 0.3rem;
    }
  `
})
export class LoginComponent {
  password = '';
  isLoading = false;
  errorMessage = '';
  readonly AppConfig = AppConfig;

  constructor(
    private vaultService: VaultService,
    private router: Router
  ) {}

  async onLogin(): Promise<void> {
    if (!this.password) {
      this.errorMessage = 'Please enter a master password';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const result = await this.vaultService.initVault(this.password);
      this.router.navigate(['/vault']);
    } catch (error) {
      this.errorMessage = 'Invalid master password. Please try again.';
      console.error('Login error:', error);
    } finally {
      this.isLoading = false;
    }
  }
}
