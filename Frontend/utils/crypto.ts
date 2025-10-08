import CryptoJS from 'crypto-js';

export interface VaultItemData {
  title: string;
  username: string;
  password: string;
  url?: string;
  notes?: string;
}

/**
 * Generate encryption key from user password
 * In production, consider using PBKDF2 with more iterations
 */
export const deriveKey = (userPassword: string, email: string): string => {
  // Combine password and email as salt for key derivation
  return CryptoJS.PBKDF2(userPassword, email, {
    keySize: 256 / 32,
    iterations: 10000,
  }).toString();
};

/**
 * Encrypt vault item data
 */
export const encryptData = (
  data: VaultItemData,
  encryptionKey: string
): { encryptedData: string; iv: string } => {
  const jsonData = JSON.stringify(data);
  
  // Generate random IV
  const iv = CryptoJS.lib.WordArray.random(16);
  
  // Encrypt data
  const encrypted = CryptoJS.AES.encrypt(jsonData, encryptionKey, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  
  return {
    encryptedData: encrypted.toString(),
    iv: iv.toString(CryptoJS.enc.Hex),
  };
};

/**
 * Decrypt vault item data
 */
export const decryptData = (
  encryptedData: string,
  iv: string,
  encryptionKey: string
): VaultItemData => {
  try {
    const ivWordArray = CryptoJS.enc.Hex.parse(iv);
    
    const decrypted = CryptoJS.AES.decrypt(encryptedData, encryptionKey, {
      iv: ivWordArray,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    
    const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);
    
    if (!decryptedString) {
      throw new Error('Decryption failed');
    }
    
    return JSON.parse(decryptedString);
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data. Invalid encryption key.');
  }
};

/**
 * Generate a strong random password
 */
export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeLookAlikes: boolean;
}

export const generatePassword = (options: PasswordOptions): string => {
  let charset = '';
  
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  // Characters that look similar
  const lookAlikes = 'il1Lo0O';
  
  if (options.includeLowercase) {
    charset += options.excludeLookAlikes
      ? lowercase.split('').filter(c => !lookAlikes.includes(c)).join('')
      : lowercase;
  }
  
  if (options.includeUppercase) {
    charset += options.excludeLookAlikes
      ? uppercase.split('').filter(c => !lookAlikes.includes(c)).join('')
      : uppercase;
  }
  
  if (options.includeNumbers) {
    charset += options.excludeLookAlikes
      ? numbers.split('').filter(c => !lookAlikes.includes(c)).join('')
      : numbers;
  }
  
  if (options.includeSymbols) {
    charset += symbols;
  }
  
  if (!charset) {
    throw new Error('At least one character type must be selected');
  }
  
  let password = '';
  const randomValues = new Uint32Array(options.length);
  crypto.getRandomValues(randomValues);
  
  for (let i = 0; i < options.length; i++) {
    password += charset[randomValues[i] % charset.length];
  }
  
  return password;
};

