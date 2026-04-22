import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VaultService } from '../vault.service';

@Component({
  selector: 'app-create-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="create-container">
      <div class="create-box">
        <div class="header">
          <button class="btn-back" (click)="goBack()" title="Go back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <h1>Add New Item</h1>
        </div>
        
        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="itemType">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              Type
            </label>
            <select id="itemType" [(ngModel)]="itemType" name="itemType" required>
              <option value="text">Text</option>
              <option value="image">Image</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Title
            </label>
            <input 
              type="text" 
              id="title" 
              [(ngModel)]="title" 
              name="title"
              placeholder="Enter a title for this item"
              required
            >
          </div>
          
          <div class="form-group" *ngIf="itemType === 'text'">
            <label for="content">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
              Content
            </label>
            <textarea 
              id="content" 
              [(ngModel)]="content" 
              name="content"
              placeholder="Enter your text content"
              rows="8"
              required
            ></textarea>
          </div>
          
          <div class="form-group" *ngIf="itemType === 'image'">
            <label for="image">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              Image
            </label>
            <input 
              type="file" 
              id="image" 
              (change)="onImageChange($event)"
              accept="image/*"
              required
            >
            <div *ngIf="imagePreview" class="image-preview">
              <img [src]="imagePreview" alt="Preview">
            </div>
          </div>
          
          <button type="submit" [disabled]="isLoading" class="btn-primary">
            <svg *ngIf="!isLoading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            <span *ngIf="isLoading">Saving...</span>
            <span *ngIf="!isLoading">Save to Vault</span>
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
      </div>
    </div>
  `,
  styles: `
    .create-container {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .create-box {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 2px 12px var(--shadow);
      border: 1px solid var(--border-color);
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
      transform: translateX(-2px);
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
    
    .theme-toggle {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 50%;
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      color: var(--text-primary);
    }
    
    .theme-toggle:hover {
      background: var(--bg-primary);
      transform: scale(1.1);
    }
    
    .theme-toggle .icon {
      width: 24px;
      height: 24px;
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
    
    input[type="text"],
    select,
    textarea {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid var(--border-color);
      border-radius: 10px;
      font-size: 1rem;
      box-sizing: border-box;
      font-family: inherit;
      transition: all 0.3s;
      background: var(--input-bg);
      color: var(--text-primary);
    }
    
    input[type="text"]:focus,
    select:focus,
    textarea:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    input[type="text"]::placeholder,
    textarea::placeholder {
      color: var(--text-secondary);
    }
    
    textarea {
      resize: vertical;
      min-height: 150px;
    }
    
    input[type="file"] {
      width: 100%;
      padding: 0.875rem;
      border: 2px dashed var(--border-color);
      border-radius: 10px;
      cursor: pointer;
      background: var(--input-bg);
      color: var(--text-primary);
    }
    
    input[type="file"]::file-selector-button {
      background: var(--accent-primary);
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      margin-right: 1rem;
    }
    
    .image-preview {
      margin-top: 1rem;
      border-radius: 10px;
      overflow: hidden;
      max-height: 300px;
      border: 1px solid var(--border-color);
    }
    
    .image-preview img {
      width: 100%;
      height: auto;
      object-fit: contain;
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
  `
})
export class CreateItemComponent {
  itemType = 'text';
  title = '';
  content = '';
  imageData = '';
  imagePreview = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private vaultService: VaultService,
    private router: Router
  ) {}

  onImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
        this.imageData = this.imagePreview;
      };
      reader.readAsDataURL(file);
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.title) {
      this.errorMessage = 'Please enter a title';
      return;
    }

    const data = this.itemType === 'text' ? this.content : this.imageData;
    
    if (!data) {
      this.errorMessage = this.itemType === 'text' 
        ? 'Please enter content' 
        : 'Please select an image';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      await this.vaultService.createItem({
        item_type: this.itemType,
        title: this.title,
        data: data
      });
      this.router.navigate(['/vault']);
    } catch (error) {
      this.errorMessage = 'Failed to save item. Please try again.';
      console.error('Create error:', error);
    } finally {
      this.isLoading = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/vault']);
  }
}
