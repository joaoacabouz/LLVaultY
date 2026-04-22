use aes_gcm::{
    aead::{Aead, AeadCore, KeyInit},
    Aes256Gcm, Nonce,
};
use rand::Rng;
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Manager};

// Database and encryption state
struct VaultState {
    db: Mutex<Connection>,
    master_key: Mutex<Option<Vec<u8>>>,
    db_path: Mutex<PathBuf>,
}

// Data structures
#[derive(Serialize, Deserialize)]
struct VaultItem {
    id: i64,
    item_type: String,
    title: String,
    encrypted_data: String,
    nonce: String,
    created_at: String,
    updated_at: String,
}

#[derive(Serialize, Deserialize)]
struct CreateItemRequest {
    item_type: String,
    title: String,
    data: String,
}

// Derive encryption key from master password
fn derive_key(password: &str, salt: &[u8]) -> Vec<u8> {
    let mut hasher = Sha256::new();
    hasher.update(password.as_bytes());
    hasher.update(salt);
    hasher.finalize().to_vec()
}

// Encrypt data using AES-256-GCM
fn encrypt_data(data: &[u8], key: &[u8]) -> Result<(String, String), String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    
    let cipher = Aes256Gcm::new_from_slice(key)
        .map_err(|e| format!("Failed to create cipher: {}", e))?;
    
    let nonce = Aes256Gcm::generate_nonce(&mut rand::thread_rng());
    let ciphertext = cipher
        .encrypt(&nonce, data)
        .map_err(|e| format!("Encryption failed: {}", e))?;
    
    let nonce_b64 = STANDARD.encode(nonce);
    let ciphertext_b64 = STANDARD.encode(ciphertext);
    
    Ok((ciphertext_b64, nonce_b64))
}

// Decrypt data using AES-256-GCM
fn decrypt_data(encrypted_data: &str, nonce: &str, key: &[u8]) -> Result<Vec<u8>, String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    
    let cipher = Aes256Gcm::new_from_slice(key)
        .map_err(|e| format!("Failed to create cipher: {}", e))?;
    
    let nonce_bytes = STANDARD.decode(nonce)
        .map_err(|e| format!("Failed to decode nonce: {}", e))?;
    let ciphertext = STANDARD.decode(encrypted_data)
        .map_err(|e| format!("Failed to decode ciphertext: {}", e))?;
    
    let nonce = Nonce::from_slice(&nonce_bytes);
    let plaintext = cipher
        .decrypt(nonce, ciphertext.as_ref())
        .map_err(|e| format!("Decryption failed: {}", e))?;
    
    Ok(plaintext)
}

// Initialize database
fn init_database(db_path: &PathBuf) -> Result<Connection, String> {
    let conn = Connection::open(db_path)
        .map_err(|e| format!("Failed to open database: {}", e))?;
    
    conn.execute(
        "CREATE TABLE IF NOT EXISTS vault_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_type TEXT NOT NULL,
            title TEXT NOT NULL,
            encrypted_data TEXT NOT NULL,
            nonce TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )",
        [],
    )
    .map_err(|e| format!("Failed to create table: {}", e))?;
    
    conn.execute(
        "CREATE TABLE IF NOT EXISTS vault_config (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )",
        [],
    )
    .map_err(|e| format!("Failed to create config table: {}", e))?;
    
    Ok(conn)
}

// Tauri Commands
#[tauri::command]
fn init_vault(app_handle: AppHandle, master_password: String) -> Result<bool, String> {
    let app_data_dir = app_handle
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    
    fs::create_dir_all(&app_data_dir)
        .map_err(|e| format!("Failed to create app data dir: {}", e))?;
    
    let db_path = app_data_dir.join("vault.db");
    let conn = init_database(&db_path)?;
    
    let salt = derive_key(&master_password, b"vault_salt");
    let key = derive_key(&master_password, &salt[..16]);
    
    // Check if vault already exists (has verification token)
    let verification_token: Option<String> = conn
        .query_row("SELECT value FROM vault_config WHERE key = 'verification'", [], |row| row.get(0))
        .ok();
    
    if let Some(stored_token) = verification_token {
        // Vault exists, verify password by trying to decrypt the token
        let token_parts: Vec<&str> = stored_token.split(':').collect();
        if token_parts.len() != 2 {
            return Err("Corrupted vault data".to_string());
        }
        
        let encrypted = token_parts[0];
        let nonce = token_parts[1];
        
        match decrypt_data(encrypted, nonce, &key) {
            Ok(decrypted) => {
                let token_str = String::from_utf8(decrypted)
                    .map_err(|e| format!("Invalid token: {}", e))?;
                
                if token_str == "VERIFICATION_TOKEN" {
                    // Password is correct
                    let state = VaultState {
                        db: Mutex::new(conn),
                        master_key: Mutex::new(Some(key)),
                        db_path: Mutex::new(db_path),
                    };
                    app_handle.manage(state);
                    Ok(true)
                } else {
                    Err("Invalid master password".to_string())
                }
            }
            Err(_) => Err("Invalid master password".to_string())
        }
    } else {
        // New vault, create verification token
        let verification_data = "VERIFICATION_TOKEN".as_bytes();
        let (encrypted, nonce) = encrypt_data(verification_data, &key)?;
        let stored_value = format!("{}:{}", encrypted, nonce);
        
        conn.execute(
            "INSERT INTO vault_config (key, value) VALUES ('verification', ?1)",
            params![stored_value]
        )
        .map_err(|e| format!("Failed to store verification token: {}", e))?;
        
        let state = VaultState {
            db: Mutex::new(conn),
            master_key: Mutex::new(Some(key)),
            db_path: Mutex::new(db_path),
        };
        app_handle.manage(state);
        
        Ok(false) // false indicates new vault
    }
}

#[tauri::command]
fn create_item(
    app_handle: AppHandle,
    request: CreateItemRequest,
) -> Result<i64, String> {
    let state = app_handle.state::<VaultState>();
    let master_key = state.master_key.lock()
        .map_err(|e| format!("Failed to lock master key: {}", e))?;
    
    let key = master_key.as_ref()
        .ok_or("Vault not initialized")?;
    
    let (encrypted_data, nonce) = encrypt_data(request.data.as_bytes(), key)?;
    
    let now = chrono::Utc::now().to_rfc3339();
    
    let db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    db.execute(
        "INSERT INTO vault_items (item_type, title, encrypted_data, nonce, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![
            request.item_type,
            request.title,
            encrypted_data,
            nonce,
            now,
            now,
        ],
    )
    .map_err(|e| format!("Failed to insert item: {}", e))?;
    
    Ok(db.last_insert_rowid())
}

#[tauri::command]
fn get_items(app_handle: AppHandle) -> Result<Vec<VaultItem>, String> {
    let state = app_handle.state::<VaultState>();
    let db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    let mut stmt = db
        .prepare("SELECT id, item_type, title, encrypted_data, nonce, created_at, updated_at FROM vault_items")
        .map_err(|e| format!("Failed to prepare statement: {}", e))?;
    
    let items = stmt
        .query_map([], |row| {
            Ok(VaultItem {
                id: row.get(0)?,
                item_type: row.get(1)?,
                title: row.get(2)?,
                encrypted_data: row.get(3)?,
                nonce: row.get(4)?,
                created_at: row.get(5)?,
                updated_at: row.get(6)?,
            })
        })
        .map_err(|e| format!("Failed to query items: {}", e))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| format!("Failed to collect items: {}", e))?;
    
    Ok(items)
}

#[tauri::command]
fn get_item(app_handle: AppHandle, id: i64) -> Result<String, String> {
    let state = app_handle.state::<VaultState>();
    let master_key = state.master_key.lock()
        .map_err(|e| format!("Failed to lock master key: {}", e))?;
    
    let key = master_key.as_ref()
        .ok_or("Vault not initialized")?;
    
    let db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    let (encrypted_data, nonce): (String, String) = db
        .query_row(
            "SELECT encrypted_data, nonce FROM vault_items WHERE id = ?1",
            params![id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )
        .map_err(|e| format!("Failed to query item: {}", e))?;
    
    let decrypted_data = decrypt_data(&encrypted_data, &nonce, key)?;
    let data_string = String::from_utf8(decrypted_data)
        .map_err(|e| format!("Failed to convert to string: {}", e))?;
    
    Ok(data_string)
}

#[tauri::command]
fn delete_item(app_handle: AppHandle, id: i64) -> Result<(), String> {
    let state = app_handle.state::<VaultState>();
    let db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    db.execute("DELETE FROM vault_items WHERE id = ?1", params![id])
        .map_err(|e| format!("Failed to delete item: {}", e))?;
    
    Ok(())
}

#[tauri::command]
fn update_item(
    app_handle: AppHandle,
    id: i64,
    title: Option<String>,
    data: Option<String>,
) -> Result<(), String> {
    let state = app_handle.state::<VaultState>();
    let master_key = state.master_key.lock()
        .map_err(|e| format!("Failed to lock master key: {}", e))?;
    
    let key = master_key.as_ref()
        .ok_or("Vault not initialized")?;
    
    let db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    let now = chrono::Utc::now().to_rfc3339();
    
    if let Some(new_title) = title {
        db.execute(
            "UPDATE vault_items SET title = ?1, updated_at = ?2 WHERE id = ?3",
            params![new_title, now, id],
        )
        .map_err(|e| format!("Failed to update title: {}", e))?;
    }
    
    if let Some(new_data) = data {
        let (encrypted_data, nonce) = encrypt_data(new_data.as_bytes(), key)?;
        db.execute(
            "UPDATE vault_items SET encrypted_data = ?1, nonce = ?2, updated_at = ?3 WHERE id = ?4",
            params![encrypted_data, nonce, now, id],
        )
        .map_err(|e| format!("Failed to update data: {}", e))?;
    }
    
    Ok(())
}

#[tauri::command]
fn get_db_path(app_handle: AppHandle) -> Result<String, String> {
    let state = app_handle.state::<VaultState>();
    let db_path = state.db_path.lock()
        .map_err(|e| format!("Failed to lock db path: {}", e))?;
    
    Ok(db_path.to_string_lossy().to_string())
}

#[tauri::command]
fn change_db_path(app_handle: AppHandle, new_path: String) -> Result<(), String> {
    let state = app_handle.state::<VaultState>();
    
    // Close current database connection
    let _db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    // Copy database to new location
    let current_path = state.db_path.lock()
        .map_err(|e| format!("Failed to lock db path: {}", e))?;
    
    let new_path_buf = PathBuf::from(&new_path);
    
    // Ensure parent directory exists
    if let Some(parent) = new_path_buf.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create parent directory: {}", e))?;
    }
    
    // Copy the database file
    fs::copy(&*current_path, &new_path_buf)
        .map_err(|e| format!("Failed to copy database: {}", e))?;
    
    // Update the path in state
    let mut db_path = state.db_path.lock()
        .map_err(|e| format!("Failed to lock db path: {}", e))?;
    *db_path = new_path_buf;
    
    // Reopen database with new path
    let new_conn = init_database(&db_path)?;
    let mut db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    *db = new_conn;
    
    Ok(())
}

#[tauri::command]
fn export_database(app_handle: AppHandle, export_path: String) -> Result<(), String> {
    let state = app_handle.state::<VaultState>();
    
    // Get database path and close connection
    let db_path = {
        let db_path_lock = state.db_path.lock()
            .map_err(|e| format!("Failed to lock db path: {}", e))?;
        db_path_lock.clone()
    };
    
    // Close database connection by dropping the lock
    {
        let _db = state.db.lock()
            .map_err(|e| format!("Failed to lock database: {}", e))?;
        // Connection will be closed when _db goes out of scope
    }
    
    let export_path_buf = PathBuf::from(&export_path);
    
    // Ensure parent directory exists
    if let Some(parent) = export_path_buf.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create parent directory '{}': {}", parent.display(), e))?;
    }
    
    // Check if source database exists
    if !db_path.exists() {
        return Err(format!("Source database does not exist: {}", db_path.display()));
    }
    
    // Copy database file (now that connection is closed)
    fs::copy(&db_path, &export_path_buf)
        .map_err(|e| format!("Failed to copy from '{}' to '{}': {}. Try exporting to your Documents folder instead of Desktop.", db_path.display(), export_path_buf.display(), e))?;
    
    // Reopen database connection
    let new_conn = init_database(&db_path)?;
    let mut db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    *db = new_conn;
    
    Ok(())
}

#[tauri::command]
fn import_database(app_handle: AppHandle, import_path: String, master_password: String) -> Result<bool, String> {
    let import_path_buf = PathBuf::from(&import_path);
    
    // Verify the imported database is valid
    let conn = init_database(&import_path_buf)?;
    
    // Derive key from password
    let salt = derive_key(&master_password, b"vault_salt");
    let key = derive_key(&master_password, &salt[..16]);
    
    // Try to verify password with imported database
    let verification_token: Option<String> = conn
        .query_row("SELECT value FROM vault_config WHERE key = 'verification'", [], |row| row.get(0))
        .ok();
    
    if let Some(stored_token) = verification_token {
        let token_parts: Vec<&str> = stored_token.split(':').collect();
        if token_parts.len() != 2 {
            return Err("Corrupted vault data".to_string());
        }
        
        let encrypted = token_parts[0];
        let nonce = token_parts[1];
        
        match decrypt_data(encrypted, nonce, &key) {
            Ok(decrypted) => {
                let token_str = String::from_utf8(decrypted)
                    .map_err(|e| format!("Invalid token: {}", e))?;
                
                if token_str != "VERIFICATION_TOKEN" {
                    return Err("Invalid master password for imported database".to_string());
                }
            }
            Err(_) => return Err("Invalid master password for imported database".to_string())
        }
    } else {
        return Err("Invalid database file".to_string());
    }
    
    // Get current db path
    let state = app_handle.state::<VaultState>();
    let current_path = state.db_path.lock()
        .map_err(|e| format!("Failed to lock db path: {}", e))?;
    
    // Close current database
    let _db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    
    // Copy imported database to current location
    fs::copy(&import_path_buf, &*current_path)
        .map_err(|e| format!("Failed to import database: {}", e))?;
    
    // Reopen database
    let new_conn = init_database(&current_path)?;
    let mut db = state.db.lock()
        .map_err(|e| format!("Failed to lock database: {}", e))?;
    *db = new_conn;
    
    // Update master key
    let mut master_key = state.master_key.lock()
        .map_err(|e| format!("Failed to lock master key: {}", e))?;
    *master_key = Some(key);
    
    Ok(true)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            init_vault,
            create_item,
            get_items,
            get_item,
            delete_item,
            update_item,
            get_db_path,
            change_db_path,
            export_database,
            import_database,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
