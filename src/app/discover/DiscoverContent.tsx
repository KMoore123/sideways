'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { Post, Profile } from '@/types';

interface DiscoverContentProps {
  trendingPosts: (Post & { profiles: Profile; likes: { count: number }[] })[];
  popularProfiles: (Profile & { posts: { count: number }[] })[];
  currentUserId?: string;
}

export default function DiscoverContent({
  trendingPosts,
  popularProfiles,
  currentUserId,
}: DiscoverContentProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      const supabase = createBrowserClient();

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${searchQuery}%,display_name.ilike.%${searchQuery}%`)
        .limit(20);

      if (error) throw error;

      setSearchResults(data || []);
    } catch (err) {
      console.error('Error searching:', err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Search */}
      <div className="mb-12">
        <h1 className="text-2xl font-display font-bold text-silver tracking-wide mb-6">
          Discover
        </h1>

        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="flex-1 relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-silver/40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cinematographers..."
              className="
                w-full pl-12 pr-4 py-3
                bg-noir-200 border border-noir-400
                text-silver placeholder-silver/40
                font-mono text-sm
                transition-all duration-200
                focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30
              "
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-6 py-3 bg-gold text-noir font-mono font-medium text-sm hover:bg-gold-light transition-colors disabled:opacity-50"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Search Results */}
        {hasSearched && (
          <div className="mt-6">
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {searchResults.map((profile) => (
                  <ProfileCard key={profile.id} profile={profile} />
                ))}
              </div>
            ) : (
              <p className="text-silver/50 font-mono text-sm text-center py-8">
                No cinematographers found for &ldquo;{searchQuery}&rdquo;
              </p>
            )}
          </div>
        )}
      </div>

      {/* Trending Posts */}
      {!hasSearched && trendingPosts.length > 0 && (
        <section className="mb-12">
          <h2 className="text-lg font-display font-bold text-silver tracking-wide mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-gold" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
              <path d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
            </svg>
            Trending Frames
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {trendingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/post/${post.id}`}
                className="group relative bg-noir-200 overflow-hidden border border-noir-400 hover:border-gold/50 transition-all"
              >
                <div
                  className="relative"
                  style={{
                    aspectRatio:
                      post.aspect_ratio === '16:9'
                        ? '16/9'
                        : post.aspect_ratio === '1.85:1'
                        ? '1.85/1'
                        : '2.39/1',
                  }}
                >
                  <img
                    src={post.image_url}
                    alt={post.caption || 'Frame'}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-noir/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="text-silver font-mono text-xs truncate">
                        @{post.profiles.username}
                      </p>
                    </div>
                  </div>

                  {/* Like count */}
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-noir/70 backdrop-blur-sm">
                    <svg className="w-3 h-3 text-gold" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="text-xs font-mono text-silver">
                      {post.likes?.[0]?.count || 0}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Popular Cinematographers */}
      {!hasSearched && popularProfiles.length > 0 && (
        <section>
          <h2 className="text-lg font-display font-bold text-silver tracking-wide mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Cinematographers
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {popularProfiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                postCount={profile.posts?.[0]?.count || 0}
              />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!hasSearched && trendingPosts.length === 0 && popularProfiles.length === 0 && (
        <div className="text-center py-20">
          <div className="inline-block p-8 border border-dashed border-noir-400">
            <svg
              className="w-16 h-16 mx-auto text-silver/30 mb-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-silver/50 font-mono text-sm">
              Nothing to discover yet
            </p>
            <p className="text-silver/30 font-mono text-xs mt-2">
              Be the first to share a frame
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Profile card component
function ProfileCard({ profile, postCount }: { profile: Profile; postCount?: number }) {
  return (
    <Link
      href={`/profile/${profile.username}`}
      className="flex items-center gap-4 p-4 bg-noir-100 border border-noir-400 hover:border-gold/50 transition-all group"
    >
      <div className="w-12 h-12 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden flex-shrink-0">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.username}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gold font-mono text-lg">
            {profile.username[0].toUpperCase()}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-silver font-mono text-sm group-hover:text-gold transition-colors truncate">
          {profile.display_name || profile.username}
        </p>
        <p className="text-silver/40 font-mono text-xs truncate">
          @{profile.username}
        </p>
        {postCount !== undefined && (
          <p className="text-silver/30 font-mono text-xs mt-1">
            {postCount} frames
          </p>
        )}
      </div>
      <svg
        className="w-5 h-5 text-silver/30 group-hover:text-gold transition-colors"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}
