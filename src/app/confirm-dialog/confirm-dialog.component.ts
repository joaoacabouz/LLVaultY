import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dialog-overlay" *ngIf="isOpen" (click)="onOverlayClick($event)">
      <div class="dialog-box">
        <div class="dialog-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <h2>{{ title }}</h2>
        <p>{{ message }}</p>
        <div class="dialog-actions">
          <button class="btn-cancel" (click)="onCancel()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Cancel
          </button>
          <button class="btn-confirm" (click)="onConfirm()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .dialog-box {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 2rem;
      max-width: 400px;
      width: 90%;
      border: 1px solid var(--border-color);
      box-shadow: 0 20px 60px var(--shadow);
      animation: slideUp 0.3s ease-out;
    }
    
    @keyframes slideUp {
      from { 
        opacity: 0;
        transform: translateY(20px);
      }
      to { 
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .dialog-icon {
      display: flex;
      justify-content: center;
      margin-bottom: 1rem;
    }
    
    .dialog-icon svg {
      width: 48px;
      height: 48px;
      color: var(--error);
    }
    
    h2 {
      margin: 0 0 0.5rem 0;
      color: var(--text-primary);
      font-size: 1.5rem;
      font-weight: 700;
      text-align: center;
    }
    
    p {
      margin: 0 0 1.5rem 0;
      color: var(--text-secondary);
      text-align: center;
      font-size: 0.95rem;
    }
    
    .dialog-actions {
      display: flex;
      gap: 1rem;
    }
    
    .dialog-actions button {
      flex: 1;
      padding: 0.875rem;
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
    
    .dialog-actions button svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-cancel {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }
    
    .btn-cancel:hover {
      background: var(--bg-primary);
    }
    
    .btn-confirm {
      background: var(--error);
      color: white;
    }
    
    .btn-confirm:hover {
      opacity: 0.9;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(255, 107, 107, 0.3);
    }
  `
})
export class ConfirmDialogComponent {
  isOpen = false;
  title = 'Confirm Delete';
  message = 'Are you sure you want to delete this item?';
  private confirmCallback: (() => void) | null = null;
  private cancelCallback: (() => void) | null = null;

  open(options: {
    title?: string;
    message?: string;
    onConfirm: () => void;
    onCancel?: () => void;
  }): void {
    this.title = options.title || 'Confirm Delete';
    this.message = options.message || 'Are you sure you want to delete this item?';
    this.confirmCallback = options.onConfirm;
    this.cancelCallback = options.onCancel || null;
    this.isOpen = true;
  }

  onConfirm(): void {
    if (this.confirmCallback) {
      this.confirmCallback();
    }
    this.close();
  }

  onCancel(): void {
    if (this.cancelCallback) {
      this.cancelCallback();
    }
    this.close();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  close(): void {
    this.isOpen = false;
    this.confirmCallback = null;
    this.cancelCallback = null;
  }
}
