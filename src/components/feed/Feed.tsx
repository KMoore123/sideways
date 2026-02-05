'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { createBrowserClient } from '@/lib/supabase';
import PostCard from './PostCard';
import { PostWithAuthor } from '@/types';

interface FeedProps {
  initialPosts?: PostWithAuthor[];
  currentUserId?: string;
  userLikes?: string[];
  userBookmarks?: string[];
}

const POSTS_PER_PAGE = 10;

export default function Feed({
  initialPosts = [],
  currentUserId,
  userLikes = [],
  userBookmarks = [],
}: FeedProps) {
  const [posts, setPosts] = useState<PostWithAuthor[]>(initialPosts);
  const [isLoading, setIsLoading] = useState(initialPosts.length === 0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchPosts = useCallback(async (offset = 0) => {
    const supabase = createBrowserClient();

    try {
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_user_id_fkey (
            id,
            username,
            display_name,
            avatar_url
          ),
          likes (count),
          comments (count)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + POSTS_PER_PAGE - 1);

      if (fetchError) throw fetchError;

      if (data.length < POSTS_PER_PAGE) {
        setHasMore(false);
      }

      if (offset === 0) {
        setPosts(data as unknown as PostWithAuthor[]);
      } else {
        setPosts((prev) => [...prev, ...(data as unknown as PostWithAuthor[])]);
      }
    } catch (err) {
      setError('Failed to load feed');
      console.error('Error fetching posts:', err);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    if (initialPosts.length === 0) {
      fetchPosts();
    }
  }, [fetchPosts, initialPosts.length]);

  // Infinite scroll observer
  useEffect(() => {
    if (isLoading || !hasMore) return;

    const handleObserver = (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && !isLoadingMore && hasMore) {
        setIsLoadingMore(true);
        fetchPosts(posts.length);
      }
    };

    observerRef.current = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0,
    });

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [isLoading, isLoadingMore, hasMore, posts.length, fetchPosts]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <svg
          className="animate-spin h-10 w-10 text-gold mb-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <p className="text-silver/50 font-mono text-sm">Loading frames...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 font-mono text-sm mb-4">{error}</p>
        <button
          onClick={() => fetchPosts()}
          className="text-gold hover:text-gold-light font-mono text-sm underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="inline-block p-8 border border-dashed border-noir-400">
          <svg
            className="w-16 h-10 mx-auto text-silver/30 mb-6"
            viewBox="0 0 64 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="2" y="2" width="60" height="36" rx="2" />
            <line x1="2" y1="10" x2="62" y2="10" strokeOpacity="0.3" />
            <line x1="2" y1="30" x2="62" y2="30" strokeOpacity="0.3" />
            <circle cx="32" cy="20" r="6" strokeOpacity="0.5" />
          </svg>
          <p className="text-silver/50 font-mono text-sm mb-2">
            No frames yet
          </p>
          <p className="text-silver/30 font-mono text-xs">
            Be the first to share a horizontal frame
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          initialLiked={userLikes.includes(post.id)}
          initialLikeCount={post.likes?.[0]?.count || 0}
          initialBookmarked={userBookmarks.includes(post.id)}
        />
      ))}

      {/* Load more trigger */}
      <div ref={loadMoreRef} className="py-4">
        {isLoadingMore && (
          <div className="flex justify-center">
            <svg
              className="animate-spin h-6 w-6 text-gold"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}
        {!hasMore && posts.length > POSTS_PER_PAGE && (
          <p className="text-center text-silver/30 font-mono text-xs">
            You&apos;ve seen all frames
          </p>
        )}
      </div>
    </div>
  );
}
