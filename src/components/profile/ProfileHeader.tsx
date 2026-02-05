'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { Button } from '@/components/ui';
import { Profile } from '@/types';

interface ProfileHeaderProps {
  profile: Profile;
  isOwnProfile: boolean;
  currentUserId?: string;
  initialFollowing?: boolean;
  postCount: number;
  followerCount: number;
  followingCount: number;
}

export default function ProfileHeader({
  profile,
  isOwnProfile,
  currentUserId,
  initialFollowing = false,
  postCount,
  followerCount: initialFollowerCount,
  followingCount,
}: ProfileHeaderProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);
  const [isLoading, setIsLoading] = useState(false);

  const handleFollow = async () => {
    if (!currentUserId || isLoading) return;

    setIsLoading(true);
    const supabase = createBrowserClient();

    try {
      if (isFollowing) {
        await supabase
          .from('follows')
          .delete()
          .eq('follower_id', currentUserId)
          .eq('following_id', profile.id);

        setIsFollowing(false);
        setFollowerCount((prev) => Math.max(0, prev - 1));
      } else {
        await supabase.from('follows').insert({
          follower_id: currentUserId,
          following_id: profile.id,
        });

        // Create follow notification
        await supabase.from('notifications').insert({
          user_id: profile.id,
          actor_id: currentUserId,
          type: 'follow',
        });

        setIsFollowing(true);
        setFollowerCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="border-b border-noir-400 pb-8 mb-8">
      <div className="flex items-start gap-6">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-noir-300 border-2 border-noir-400 flex items-center justify-center overflow-hidden flex-shrink-0">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.username}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gold font-display text-3xl">
              {profile.username[0].toUpperCase()}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-2xl font-display font-bold text-silver truncate">
              {profile.display_name || profile.username}
            </h1>
            {!isOwnProfile && currentUserId && (
              <Button
                variant={isFollowing ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleFollow}
                isLoading={isLoading}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            )}
            {isOwnProfile && (
              <Link href="/settings">
                <Button variant="secondary" size="sm">
                  Edit Profile
                </Button>
              </Link>
            )}
          </div>

          <p className="text-silver/50 font-mono text-sm mb-3">
            @{profile.username}
          </p>

          {profile.bio && (
            <p className="text-silver/70 font-mono text-sm mb-4 max-w-md">
              {profile.bio}
            </p>
          )}

          {/* Stats */}
          <div className="flex gap-6 text-sm font-mono">
            <div>
              <span className="text-silver font-semibold">{postCount}</span>
              <span className="text-silver/50 ml-1">frames</span>
            </div>
            <div>
              <span className="text-silver font-semibold">{followerCount}</span>
              <span className="text-silver/50 ml-1">followers</span>
            </div>
            <div>
              <span className="text-silver font-semibold">{followingCount}</span>
              <span className="text-silver/50 ml-1">following</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
