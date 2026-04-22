import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

export interface VaultItem {
  id: number;
  item_type: string;
  title: string;
  encrypted_data: string;
  nonce: string;
  created_at: string;
  updated_at: string;
}

export interface CreateItemRequest {
  item_type: string;
  title: string;
  data: string;
}

@Injectable({
  providedIn: 'root'
})
export class VaultService {
  async initVault(masterPassword: string): Promise<{ isNewVault: boolean }> {
    const result = await invoke<boolean>('init_vault', { masterPassword });
    return { isNewVault: !result };
  }

  async createItem(request: CreateItemRequest): Promise<number> {
    return await invoke<number>('create_item', { request });
  }

  async getItems(): Promise<VaultItem[]> {
    return await invoke<VaultItem[]>('get_items');
  }

  async getItem(id: number): Promise<string> {
    return await invoke<string>('get_item', { id });
  }

  async deleteItem(id: number): Promise<void> {
    await invoke('delete_item', { id });
  }

  async updateItem(id: number, title?: string, data?: string): Promise<void> {
    await invoke('update_item', { id, title, data });
  }

  async getDbPath(): Promise<string> {
    return await invoke<string>('get_db_path');
  }

  async changeDbPath(newPath: string): Promise<void> {
    await invoke('change_db_path', { newPath });
  }

  async exportDatabase(exportPath: string): Promise<void> {
    await invoke('export_database', { exportPath });
  }

  async importDatabase(importPath: string, masterPassword: string): Promise<boolean> {
    return await invoke<boolean>('import_database', { importPath, masterPassword });
  }
}
