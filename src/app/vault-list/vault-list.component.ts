import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { VaultService, VaultItem } from '../vault.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { AppConfig } from '../config';

@Component({
  selector: 'app-vault-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="vault-container">
      <div class="header">
        <div class="header-left">
          <h1>My Vault</h1>
          <p class="subtitle">{{ filteredItems.length }} item{{ filteredItems.length !== 1 ? 's' : '' }} stored</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input 
              type="text" 
              [(ngModel)]="searchQuery" 
              placeholder="Search items..."
              (input)="onSearch()"
            >
          </div>
          <button class="btn-primary" (click)="createNewItem()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add New Item
          </button>
        </div>
      </div>
      
      <div *ngIf="isLoading" class="loading">
        <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" stroke-dasharray="60" stroke-dashoffset="20"/>
        </svg>
        Loading vault items...
      </div>
      
      <div *ngIf="!isLoading && filteredItems.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
        <h2>Your vault is empty</h2>
        <p>Click "Add New Item" to store your first encrypted item</p>
      </div>
      
      <div *ngIf="!isLoading" class="items-grid">
        <div 
          *ngFor="let item of filteredItems" 
          class="item-card"
          (click)="viewItem(item.id)"
        >
          <div class="item-icon">
            <svg *ngIf="item.item_type === 'text'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            <svg *ngIf="item.item_type === 'image'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
          <div class="item-info">
            <h3>{{ item.title }}</h3>
            <p class="item-type">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              </svg>
              {{ item.item_type }}
            </p>
            <p class="item-date">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Created: {{ formatDate(item.created_at) }}
            </p>
          </div>
          <button 
            class="btn-delete" 
            (click)="showDeleteDialog(item.id, $event)"
            title="Delete item"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </div>
      
      <app-confirm-dialog #confirmDialog></app-confirm-dialog>
      
      <footer class="app-footer">
        <div class="footer-content">
          <span class="footer-text">{{ AppConfig.appName }}</span>
          <span class="footer-divider">|</span>
          <span class="footer-version">v{{ AppConfig.version }}</span>
          <span class="footer-divider">|</span>
          <span class="footer-encryption">{{ AppConfig.encryptionAlgorithm }}</span>
          <button class="btn-footer-settings" (click)="openSettings()" title="Settings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
      </footer>
    </div>
  `,
  styles: `
    .vault-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
      min-height: calc(100vh - 60px);
      padding-bottom: 80px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }
    
    .header-left h1 {
      margin: 0;
      color: var(--text-primary);
      font-size: 2rem;
      font-weight: 700;
    }
    
    .subtitle {
      margin: 0.25rem 0 0 0;
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    
    .header-right {
      display: flex;
      gap: 1rem;
      align-items: center;
    }
    
    .search-box {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 10px;
      padding: 0.5rem 1rem;
      min-width: 250px;
    }
    
    .search-box svg {
      width: 18px;
      height: 18px;
      color: var(--text-secondary);
    }
    
    .search-box input {
      background: transparent;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-size: 0.9rem;
      width: 100%;
    }
    
    .search-box input::placeholder {
      color: var(--text-secondary);
    }
    
    .version {
      background: var(--bg-secondary);
      color: var(--text-secondary);
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
      border: 1px solid var(--border-color);
    }
    
    .btn-primary {
      padding: 0.75rem 1.5rem;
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
      gap: 0.5rem;
    }
    
    .btn-primary svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
    }
    
    .loading {
      text-align: center;
      padding: 3rem;
      color: var(--text-secondary);
      font-size: 1.1rem;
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
    
    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: var(--bg-card);
      border-radius: 16px;
      border: 1px solid var(--border-color);
    }
    
    .empty-state svg {
      width: 64px;
      height: 64px;
      color: var(--text-secondary);
      margin-bottom: 1rem;
    }
    
    .empty-state h2 {
      margin: 0 0 0.5rem 0;
      color: var(--text-primary);
      font-size: 1.5rem;
    }
    
    .empty-state p {
      margin: 0;
      color: var(--text-secondary);
    }
    
    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    .item-card {
      background: var(--bg-card);
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px var(--shadow);
      cursor: pointer;
      transition: all 0.3s;
      position: relative;
      border: 1px solid var(--border-color);
    }
    
    .item-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px var(--shadow);
    }
    
    .item-icon {
      margin-bottom: 1rem;
    }
    
    .item-icon svg {
      width: 48px;
      height: 48px;
      color: var(--accent-primary);
    }
    
    .item-info h3 {
      margin: 0 0 0.5rem 0;
      color: var(--text-primary);
      font-size: 1.2rem;
      font-weight: 600;
    }
    
    .item-type {
      margin: 0 0 0.5rem 0;
      color: var(--accent-primary);
      font-weight: 500;
      font-size: 0.85rem;
      text-transform: uppercase;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .item-type svg {
      width: 16px;
      height: 16px;
    }
    
    .item-date {
      margin: 0;
      color: var(--text-secondary);
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    
    .item-date svg {
      width: 16px;
      height: 16px;
    }
    
    .btn-delete {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.2s;
      color: var(--text-secondary);
    }
    
    .btn-delete svg {
      width: 20px;
      height: 20px;
    }
    
    .btn-delete:hover {
      background: var(--error);
      color: white;
    }
    
    .app-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: var(--bg-secondary);
      border-top: 1px solid var(--border-color);
      padding: 1rem;
      z-index: 100;
    }
    
    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
    
    .footer-text {
      font-weight: 500;
      color: var(--text-primary);
    }
    
    .footer-version {
      font-weight: 600;
      color: var(--accent-primary);
    }
    
    .footer-encryption {
      font-family: monospace;
      font-size: 0.8rem;
    }
    
    .footer-divider {
      color: var(--border-color);
    }
    
    .btn-footer-settings {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 0.5rem;
      margin-left: 1rem;
      transition: all 0.3s;
      display: flex;
      align-items: center;
    }
    
    .btn-footer-settings:hover {
      color: var(--text-primary);
      transform: rotate(45deg);
    }
    
    .btn-footer-settings svg {
      width: 18px;
      height: 18px;
    }
  `
})
export class VaultListComponent implements OnInit {
  items: VaultItem[] = [];
  filteredItems: VaultItem[] = [];
  isLoading = true;
  searchQuery = '';
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  readonly AppConfig = AppConfig;

  constructor(
    private vaultService: VaultService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadItems();
  }

  async loadItems(): Promise<void> {
    this.isLoading = true;
    try {
      this.items = await this.vaultService.getItems();
      this.filteredItems = this.items;
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      this.isLoading = false;
    }
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) {
      this.filteredItems = this.items;
      return;
    }
    
    const query = this.searchQuery.toLowerCase();
    this.filteredItems = this.items.filter(item => 
      item.title.toLowerCase().includes(query) ||
      item.item_type.toLowerCase().includes(query)
    );
  }

  createNewItem(): void {
    this.router.navigate(['/vault/create']);
  }

  openSettings(): void {
    this.router.navigate(['/settings']);
  }

  viewItem(id: number): void {
    this.router.navigate(['/vault/item', id]);
  }

  showDeleteDialog(id: number, event: Event): void {
    event.stopPropagation();
    this.confirmDialog.open({
      title: 'Delete Item',
      message: 'Are you sure you want to delete this item? This action cannot be undone.',
      onConfirm: () => this.deleteItem(id)
    });
  }

  async deleteItem(id: number): Promise<void> {
    try {
      await this.vaultService.deleteItem(id);
      await this.loadItems();
    } catch (error) {
      console.error('Failed to delete item:', error);
      alert('Failed to delete item');
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
