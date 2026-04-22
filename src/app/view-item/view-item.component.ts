import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { VaultService } from '../vault.service';

@Component({
  selector: 'app-view-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="view-container">
      <div class="view-box">
        <div class="header">
          <button class="btn-back" (click)="goBack()" title="Go back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <h1>{{ title }}</h1>
          <button class="btn-edit" (click)="enableEdit()" *ngIf="!isEditing" title="Edit item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </button>
        </div>
        
        <div *ngIf="isLoading" class="loading">
          <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
          </svg>
          Loading item...
        </div>
        
        <div *ngIf="!isLoading && !isEditing">
          <div *ngIf="itemType === 'text'" class="content-display">
            <pre>{{ content }}</pre>
          </div>
          
          <div *ngIf="itemType === 'image'" class="image-display">
            <img [src]="content" alt="Stored image">
          </div>
          
          <div class="meta-info">
            <p>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              <strong>Type:</strong> {{ itemType }}
            </p>
            <p>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <strong>Created:</strong> {{ formatDate(createdAt) }}
            </p>
            <p>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              <strong>Updated:</strong> {{ formatDate(updatedAt) }}
            </p>
          </div>
        </div>
        
        <div *ngIf="isEditing">
          <form (ngSubmit)="onSave()">
            <div class="form-group">
              <label for="editTitle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Title
              </label>
              <input 
                type="text" 
                id="editTitle" 
                name="editTitle"
                [(ngModel)]="editTitle" 
                required
              >
            </div>
            
            <div class="form-group" *ngIf="itemType === 'text'">
              <label for="editContent">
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
                id="editContent" 
                name="editContent"
                [(ngModel)]="editContent" 
                rows="8"
                required
              ></textarea>
            </div>
            
            <div class="form-group" *ngIf="itemType === 'image'">
              <label for="editImage">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                Update Image
              </label>
              <input 
                type="file" 
                id="editImage" 
                (change)="onImageChange($event)"
                accept="image/*"
              >
              <div *ngIf="editImagePreview" class="image-preview">
                <img [src]="editImagePreview" alt="Preview">
              </div>
            </div>
            
            <div class="button-group">
              <button type="submit" [disabled]="isSaving" class="btn-primary">
                <svg *ngIf="!isSaving" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                <span *ngIf="isSaving">Saving...</span>
                <span *ngIf="!isSaving">Save Changes</span>
              </button>
              <button type="button" (click)="cancelEdit()" [disabled]="isSaving" class="btn-secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: `
    .view-container {
      padding: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }
    
    .view-box {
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
      flex-wrap: wrap;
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
      flex-grow: 1;
      font-size: 1.75rem;
      font-weight: 700;
    }
    
    .header-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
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
    
    .btn-edit {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      cursor: pointer;
      padding: 0.75rem 1rem;
      transition: all 0.3s;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      font-weight: 500;
    }
    
    .btn-edit:hover {
      background: var(--bg-primary);
    }
    
    .btn-edit svg {
      width: 18px;
      height: 18px;
    }
    
    .loading {
      text-align: center;
      padding: 3rem;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
    }
    
    .spinner {
      width: 24px;
      height: 24px;
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .content-display {
      background: var(--bg-secondary);
      padding: 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
      border: 1px solid var(--border-color);
    }
    
    .content-display pre {
      margin: 0;
      white-space: pre-wrap;
      word-wrap: break-word;
      font-family: inherit;
      color: var(--text-primary);
    }
    
    .image-display {
      margin-bottom: 1.5rem;
      text-align: center;
    }
    
    .image-display img {
      max-width: 100%;
      max-height: 600px;
      border-radius: 12px;
      border: 1px solid var(--border-color);
    }
    
    .meta-info {
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
    }
    
    .meta-info p {
      margin: 0.75rem 0;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .meta-info svg {
      width: 18px;
      height: 18px;
    }
    
    .meta-info strong {
      color: var(--text-primary);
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
    textarea:focus {
      outline: none;
      border-color: var(--accent-primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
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
    
    .button-group {
      display: flex;
      gap: 1rem;
    }
    
    .button-group button {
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
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
      color: white;
    }
    
    .btn-primary svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
    }
    
    .btn-secondary {
      background: var(--bg-secondary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
    }
    
    .btn-secondary svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-secondary:hover:not(:disabled) {
      background: var(--bg-primary);
    }
    
    .button-group button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `
})
export class ViewItemComponent implements OnInit {
  itemId: number = 0;
  title = '';
  itemType = '';
  content = '';
  createdAt = '';
  updatedAt = '';
  isLoading = true;
  isEditing = false;
  isSaving = false;
  editTitle = '';
  editContent = '';
  editImageData = '';
  editImagePreview = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vaultService: VaultService
  ) {}

  async ngOnInit(): Promise<void> {
    this.itemId = Number(this.route.snapshot.paramMap.get('id'));
    await this.loadItem();
  }

  async loadItem(): Promise<void> {
    this.isLoading = true;
    try {
      const items = await this.vaultService.getItems();
      const item = items.find(i => i.id === this.itemId);
      
      if (item) {
        this.title = item.title;
        this.itemType = item.item_type;
        this.createdAt = item.created_at;
        this.updatedAt = item.updated_at;
        
        this.content = await this.vaultService.getItem(this.itemId);
        
        this.editTitle = this.title;
        this.editContent = this.content;
        this.editImageData = this.content;
        this.editImagePreview = this.content;
      } else {
        this.router.navigate(['/vault']);
      }
    } catch (error) {
      console.error('Failed to load item:', error);
      this.router.navigate(['/vault']);
    } finally {
      this.isLoading = false;
    }
  }

  enableEdit(): void {
    this.isEditing = true;
    this.editTitle = this.title;
    this.editContent = this.content;
    this.editImageData = this.content;
    this.editImagePreview = this.content;
  }

  onImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.editImagePreview = e.target?.result as string;
        this.editImageData = this.editImagePreview;
      };
      reader.readAsDataURL(file);
    }
  }

  async onSave(): Promise<void> {
    if (!this.editTitle) {
      alert('Please enter a title');
      return;
    }

    this.isSaving = true;

    try {
      await this.vaultService.updateItem(
        this.itemId,
        this.editTitle,
        this.itemType === 'text' ? this.editContent : this.editImageData
      );
      
      this.title = this.editTitle;
      this.content = this.itemType === 'text' ? this.editContent : this.editImageData;
      this.isEditing = false;
      await this.loadItem();
    } catch (error) {
      console.error('Failed to update item:', error);
      alert('Failed to save changes');
    } finally {
      this.isSaving = false;
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editTitle = this.title;
    this.editContent = this.content;
    this.editImageData = this.content;
    this.editImagePreview = this.content;
  }

  goBack(): void {
    this.router.navigate(['/vault']);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
