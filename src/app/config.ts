export const AppConfig = {
  appName: 'LLVaultY',
  version: '1.0.2',
  description: 'Secure storage for your sensitive data, Images and Text.',
  encryptionAlgorithm: 'AES-256-GCM',
  maxFileSize: 1024 * 1024 * 1024, // 1GB in bytes
  supportedImageTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
} as const;

export type AppConfig = typeof AppConfig;
