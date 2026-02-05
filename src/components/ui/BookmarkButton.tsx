'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase';
import { useToast } from './Toast';

interface BookmarkButtonProps {
  postId: string;
  currentUserId?: string;
  initialBookmarked?: boolean;
}

export default function BookmarkButton({
  postId,
  currentUserId,
  initialBookmarked = false,
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleBookmark = async () => {
    if (!currentUserId || isLoading) return;

    setIsLoading(true);
    const supabase = createBrowserClient();

    try {
      if (isBookmarked) {
        await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', currentUserId)
          .eq('post_id', postId);

        setIsBookmarked(false);
        showToast('Removed from saved', 'info');
      } else {
        await supabase.from('bookmarks').insert({
          user_id: currentUserId,
          post_id: postId,
        });

        setIsBookmarked(true);
        showToast('Frame saved', 'success');
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      showToast('Failed to update bookmark', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleBookmark}
      disabled={!currentUserId || isLoading}
      className={`
        transition-all
        ${isBookmarked ? 'text-gold' : 'text-silver/60 hover:text-gold'}
        ${!currentUserId ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${isLoading ? 'opacity-50' : ''}
      `}
      title={isBookmarked ? 'Remove from saved' : 'Save frame'}
    >
      <svg
        className="w-5 h-5"
        fill={isBookmarked ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
        />
      </svg>
    </button>
  );
}
