import { ValidationResult } from '@/types';

export function validateUsername(username: string): ValidationResult {
  if (!username) {
    return { isValid: false, error: 'Username is required' };
  }

  if (username.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters' };
  }

  if (username.length > 20) {
    return { isValid: false, error: 'Username must be 20 characters or less' };
  }

  if (!/^[a-z0-9_]+$/.test(username)) {
    return {
      isValid: false,
      error: 'Username can only contain lowercase letters, numbers, and underscores'
    };
  }

  if (username !== username.toLowerCase()) {
    return { isValid: false, error: 'Username must be lowercase' };
  }

  return { isValid: true };
}

export function validateEmail(email: string): ValidationResult {
  if (!email) {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true };
}

export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters' };
  }

  return { isValid: true };
}

export function validateDisplayName(displayName: string): ValidationResult {
  if (displayName && displayName.length > 50) {
    return { isValid: false, error: 'Display name must be 50 characters or less' };
  }

  return { isValid: true };
}

export function sanitizeUsername(username: string): string {
  return username.toLowerCase().trim();
}
