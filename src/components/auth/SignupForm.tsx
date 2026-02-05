'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { Button, Input } from '@/components/ui';
import {
  validateEmail,
  validatePassword,
  validateUsername,
  validateDisplayName,
  sanitizeUsername,
} from '@/lib/validation';

export default function SignupForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    displayName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    username?: string;
    displayName?: string;
    general?: string;
  }>({});
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const usernameTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const checkUsernameAvailability = useCallback(async (username: string) => {
    if (!username || username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    const validation = validateUsername(username);
    if (!validation.isValid) {
      setUsernameAvailable(null);
      return;
    }

    setIsCheckingUsername(true);
    try {
      const supabase = createBrowserClient();
      const { data, error } = await supabase.rpc('is_username_available', {
        check_username: sanitizeUsername(username),
      });

      if (error) {
        console.error('Error checking username:', error);
        setUsernameAvailable(null);
        return;
      }

      setUsernameAvailable(data);
    } catch {
      setUsernameAvailable(null);
    } finally {
      setIsCheckingUsername(false);
    }
  }, []);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setFormData((prev) => ({ ...prev, username: value }));
    setUsernameAvailable(null);

    if (usernameTimeoutRef.current) {
      clearTimeout(usernameTimeoutRef.current);
    }

    usernameTimeoutRef.current = setTimeout(() => {
      checkUsernameAvailability(value);
    }, 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate all inputs
    const emailValidation = validateEmail(formData.email);
    const passwordValidation = validatePassword(formData.password);
    const usernameValidation = validateUsername(formData.username);
    const displayNameValidation = validateDisplayName(formData.displayName);

    const newErrors: typeof errors = {};

    if (!emailValidation.isValid) newErrors.email = emailValidation.error;
    if (!passwordValidation.isValid) newErrors.password = passwordValidation.error;
    if (!usernameValidation.isValid) newErrors.username = usernameValidation.error;
    if (!displayNameValidation.isValid) newErrors.displayName = displayNameValidation.error;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (usernameAvailable === false) {
      setErrors({ username: 'This username is already taken' });
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createBrowserClient();

      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: sanitizeUsername(formData.username),
            display_name: formData.displayName || formData.username,
          },
        },
      });

      if (error) {
        if (error.message.includes('already registered')) {
          setErrors({ email: 'This email is already registered' });
        } else {
          setErrors({ general: error.message });
        }
        return;
      }

      router.push('/feed');
      router.refresh();
    } catch {
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.general && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono animate-fade-in">
          {errors.general}
        </div>
      )}

      <Input
        label="Email"
        type="email"
        value={formData.email}
        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
        placeholder="director@studio.com"
        error={errors.email}
        autoComplete="email"
      />

      <div className="relative">
        <Input
          label="Username"
          type="text"
          value={formData.username}
          onChange={handleUsernameChange}
          placeholder="cinematic_eye"
          error={errors.username}
          autoComplete="username"
        />
        {isCheckingUsername && (
          <span className="absolute right-3 top-9 text-silver/50 text-sm font-mono">
            Checking...
          </span>
        )}
        {!isCheckingUsername && usernameAvailable === true && formData.username.length >= 3 && (
          <span className="absolute right-3 top-9 text-green-400 text-sm font-mono">
            Available
          </span>
        )}
        {!isCheckingUsername && usernameAvailable === false && (
          <span className="absolute right-3 top-9 text-red-400 text-sm font-mono">
            Taken
          </span>
        )}
        <p className="mt-1 text-xs text-silver/40 font-mono">
          3-20 characters, lowercase letters, numbers, and underscores only
        </p>
      </div>

      <Input
        label="Display Name (optional)"
        type="text"
        value={formData.displayName}
        onChange={(e) => setFormData((prev) => ({ ...prev, displayName: e.target.value }))}
        placeholder="Roger Deakins"
        error={errors.displayName}
        autoComplete="name"
      />

      <Input
        label="Password"
        type="password"
        value={formData.password}
        onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
        placeholder="••••••••"
        error={errors.password}
        autoComplete="new-password"
      />
      <p className="mt-1 text-xs text-silver/40 font-mono -mt-4">
        Minimum 8 characters
      </p>

      <Button
        type="submit"
        isLoading={isLoading}
        className="w-full"
        disabled={isCheckingUsername || usernameAvailable === false}
      >
        Create Account
      </Button>

      <p className="text-center text-silver/60 text-sm font-mono">
        Already have an account?{' '}
        <Link href="/login" className="text-gold hover:text-gold-light transition-colors">
          Sign in
        </Link>
      </p>
    </form>
  );
}
