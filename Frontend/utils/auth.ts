import { deriveKey } from './crypto';

export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';
const ENCRYPTION_KEY = 'encryption_key';

export const setAuthData = (token: string, user: User, encryptionKey: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(ENCRYPTION_KEY, encryptionKey);
  }
};

export const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const getUserData = (): User | null => {
  if (typeof window !== 'undefined') {
    const userData = localStorage.getItem(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }
  return null;
};

export const getEncryptionKey = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(ENCRYPTION_KEY);
  }
  return null;
};

export const clearAuthData = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ENCRYPTION_KEY);
  }
};

export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

