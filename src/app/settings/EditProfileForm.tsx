'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase';
import { Button, Input } from '@/components/ui';
import { Profile } from '@/types';

interface EditProfileFormProps {
  profile: Profile;
}

export default function EditProfileForm({ profile }: EditProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Avatar must be less than 2MB');
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const supabase = createBrowserClient();
      let newAvatarUrl = avatarUrl;

      // Upload new avatar if selected
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${profile.id}/${Date.now()}.${fileExt}`;

        // First, try to create avatars bucket if it doesn't exist
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile, {
            cacheControl: '3600',
            upsert: true,
          });

        if (uploadError) {
          throw new Error('Failed to upload avatar: ' + uploadError.message);
        }

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        newAvatarUrl = publicUrl;
      }

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          display_name: displayName || null,
          bio: bio || null,
          avatar_url: newAvatarUrl || null,
        })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setAvatarUrl(newAvatarUrl);
      setAvatarFile(null);
      setAvatarPreview(null);

      // Refresh the page data
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Error message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono animate-fade-in">
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-mono animate-fade-in">
          Profile updated successfully!
        </div>
      )}

      {/* Avatar */}
      <div>
        <label className="block text-silver text-sm font-mono mb-3">
          Avatar
        </label>
        <div className="flex items-center gap-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-24 h-24 rounded-full bg-noir-300 border-2 border-noir-400 hover:border-gold/50 flex items-center justify-center overflow-hidden cursor-pointer transition-all"
          >
            {avatarPreview || avatarUrl ? (
              <img
                src={avatarPreview || avatarUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-gold font-display text-2xl">
                {profile.username[0].toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Change Avatar
            </Button>
            <p className="mt-2 text-xs text-silver/40 font-mono">
              JPEG, PNG, or WebP. Max 2MB.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Username (read-only) */}
      <div>
        <label className="block text-silver text-sm font-mono mb-2">
          Username
        </label>
        <div className="px-4 py-3 bg-noir-300 border border-noir-400 text-silver/50 font-mono text-sm">
          @{profile.username}
        </div>
        <p className="mt-1 text-xs text-silver/40 font-mono">
          Username cannot be changed
        </p>
      </div>

      {/* Display Name */}
      <Input
        label="Display Name"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="How you want to be known"
        maxLength={50}
      />

      {/* Bio */}
      <div>
        <label className="block text-silver text-sm font-mono mb-2">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell us about your cinematic vision..."
          maxLength={300}
          rows={4}
          className="
            w-full px-4 py-3
            bg-noir-200 border border-noir-400
            text-silver placeholder-silver/40
            font-mono text-sm
            transition-all duration-200
            focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30
            resize-none
          "
        />
        <p className="mt-1 text-xs text-silver/40 font-mono text-right">
          {bio.length}/300
        </p>
      </div>

      {/* Submit */}
      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isLoading}
          className="flex-1"
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
}
