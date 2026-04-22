import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VaultService } from '../vault.service';
import { AppConfig } from '../config';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="settings-container">
      <div class="settings-box">
        <div class="header">
          <button class="btn-back" (click)="goBack()" title="Go back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <h1>Settings</h1>
        </div>

        <div class="settings-section">
          <h2>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Database Location
          </h2>
          <div class="setting-item">
            <label>Current Database Path</label>
            <div class="path-display">
              <input type="text" [(ngModel)]="dbPath" readonly>
              <button class="btn-change" (click)="changeDbPath()">Change</button>
            </div>
          </div>
        </div>

        <div class="settings-section">
          <h2>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Export Database
          </h2>
          <div class="setting-item">
            <label>Export to</label>
            <div class="path-display">
              <input type="text" [(ngModel)]="exportPath" placeholder="Enter export path (e.g., C:\\Users\\YourName\\Documents\\vault.db)">
              <button class="btn-export" (click)="exportDatabase()">Export</button>
            </div>
            <p class="help-text">Export your encrypted database to a backup file. Use Documents folder to avoid permission issues.</p>
          </div>
        </div>

        <div class="settings-section">
          <h2>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Import Database
          </h2>
          <div class="setting-item">
            <label>Import from</label>
            <div class="path-display">
              <input type="text" [(ngModel)]="importPath" placeholder="Enter import path (e.g., C:\\backups\\vault.db)">
              <button class="btn-import" (click)="showImportDialog()">Import</button>
            </div>
            <p class="help-text">Import a previously exported database (requires master password)</p>
          </div>
        </div>

        <div *ngIf="showImportPassword" class="import-password-dialog">
          <h3>Enter Master Password for Import</h3>
          <input type="password" [(ngModel)]="importPassword" placeholder="Master password">
          <div class="dialog-actions">
            <button class="btn-cancel" (click)="cancelImport()">Cancel</button>
            <button class="btn-confirm" (click)="confirmImport()">Import</button>
          </div>
        </div>

        <div *ngIf="errorMessage" class="error-message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {{ errorMessage }}
        </div>

        <div *ngIf="successMessage" class="success-message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {{ successMessage }}
        </div>
      </div>
    </div>
  `,
  styles: `
    .settings-container {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }

    .settings-box {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 2rem;
      border: 1px solid var(--border-color);
      box-shadow: 0 2px 12px var(--shadow);
    }

    .header {
      display: flex;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1rem;
    }

    .btn-back {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      cursor: pointer;
      padding: 0.75rem;
      transition: all 0.3s;
      color: var(--text-primary);
    }

    .btn-back:hover {
      background: var(--bg-primary);
    }

    .btn-back svg {
      width: 20px;
      height: 20px;
    }

    h1 {
      margin: 0;
      color: var(--text-primary);
      font-size: 1.75rem;
      font-weight: 700;
    }

    .settings-section {
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid var(--border-color);
    }

    .settings-section:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .settings-section h2 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0 0 1rem 0;
      color: var(--text-primary);
      font-size: 1.25rem;
      font-weight: 600;
    }

    .settings-section h2 svg {
      width: 24px;
      height: 24px;
      color: var(--accent-primary);
    }

    .setting-item {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .setting-item label {
      color: var(--text-primary);
      font-weight: 500;
      font-size: 0.95rem;
    }

    .path-display {
      display: flex;
      gap: 0.5rem;
    }

    .path-display input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 1px solid var(--border-color);
      border-radius: 10px;
      background: var(--input-bg);
      color: var(--text-primary);
      font-size: 0.9rem;
    }

    .path-display input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .path-display input[readonly] {
      background: var(--bg-secondary);
      cursor: not-allowed;
    }

    .path-display button {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-change {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-change:hover {
      background: var(--bg-primary);
    }

    .btn-export {
      background: var(--success);
      color: white;
    }

    .btn-export:hover {
      opacity: 0.9;
    }

    .btn-import {
      background: var(--accent-primary);
      color: white;
    }

    .btn-import:hover {
      opacity: 0.9;
    }

    .help-text {
      margin: 0;
      color: var(--text-secondary);
      font-size: 0.85rem;
    }

    .import-password-dialog {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 1.5rem;
      margin-top: 1rem;
    }

    .import-password-dialog h3 {
      margin: 0 0 1rem 0;
      color: var(--text-primary);
      font-size: 1rem;
      font-weight: 600;
    }

    .import-password-dialog input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid var(--border-color);
      border-radius: 10px;
      background: var(--input-bg);
      color: var(--text-primary);
      margin-bottom: 1rem;
      box-sizing: border-box;
    }

    .import-password-dialog input:focus {
      outline: none;
      border-color: var(--accent-primary);
    }

    .dialog-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .dialog-actions button {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }

    .btn-cancel {
      background: var(--bg-primary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }

    .btn-cancel:hover {
      background: var(--bg-secondary);
    }

    .btn-confirm {
      background: var(--accent-primary);
      color: white;
    }

    .btn-confirm:hover {
      opacity: 0.9;
    }

    .error-message {
      background: rgba(255, 107, 107, 0.1);
      border: 1px solid var(--error);
      color: var(--error);
      padding: 0.75rem 1rem;
      border-radius: 10px;
      margin-top: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }

    .error-message svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    .success-message {
      background: rgba(0, 217, 165, 0.1);
      border: 1px solid var(--success);
      color: var(--success);
      padding: 0.75rem 1rem;
      border-radius: 10px;
      margin-top: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
    }

    .success-message svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
  `
})
export class SettingsComponent {
  dbPath = '';
  exportPath = '';
  importPath = '';
  importPassword = '';
  showImportPassword = false;
  errorMessage = '';
  successMessage = '';
  readonly AppConfig = AppConfig;

  constructor(
    private vaultService: VaultService,
    private router: Router
  ) {
    this.loadDbPath();
  }

  async loadDbPath(): Promise<void> {
    try {
      this.dbPath = await this.vaultService.getDbPath();
    } catch (error) {
      console.error('Failed to load database path:', error);
      this.errorMessage = 'Failed to load database path';
    }
  }

  async changeDbPath(): Promise<void> {
    const newPath = prompt('Enter new database path:');
    if (!newPath) return;

    try {
      await this.vaultService.changeDbPath(newPath);
      this.dbPath = newPath;
      this.successMessage = 'Database location changed successfully';
      this.errorMessage = '';
      setTimeout(() => this.successMessage = '', 3000);
    } catch (error) {
      console.error('Failed to change database path:', error);
      this.errorMessage = 'Failed to change database location';
      this.successMessage = '';
    }
  }

  async exportDatabase(): Promise<void> {
    if (!this.exportPath) {
      this.errorMessage = 'Please enter an export path';
      return;
    }

    try {
      await this.vaultService.exportDatabase(this.exportPath);
      this.successMessage = 'Database exported successfully';
      this.errorMessage = '';
      this.exportPath = '';
      setTimeout(() => this.successMessage = '', 3000);
    } catch (error) {
      console.error('Failed to export database:', error);
      this.errorMessage = error as string || 'Failed to export database';
      this.successMessage = '';
    }
  }

  showImportDialog(): void {
    if (!this.importPath) {
      this.errorMessage = 'Please enter an import path';
      return;
    }
    this.showImportPassword = true;
    this.errorMessage = '';
  }

  cancelImport(): void {
    this.showImportPassword = false;
    this.importPassword = '';
  }

  async confirmImport(): Promise<void> {
    if (!this.importPassword) {
      this.errorMessage = 'Please enter the master password';
      return;
    }

    try {
      const success = await this.vaultService.importDatabase(this.importPath, this.importPassword);
      if (success) {
        this.successMessage = 'Database imported successfully. Please log in again.';
        this.errorMessage = '';
        this.showImportPassword = false;
        this.importPassword = '';
        this.importPath = '';
        setTimeout(() => {
          this.successMessage = '';
          this.router.navigate(['/']);
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to import database:', error);
      this.errorMessage = 'Failed to import database. Check the password and file.';
      this.successMessage = '';
    }
  }

  goBack(): void {
    this.router.navigate(['/vault']);
  }
}
