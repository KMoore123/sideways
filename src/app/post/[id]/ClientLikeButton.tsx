'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase';

interface ClientLikeButtonProps {
  postId: string;
  postUserId: string;
  currentUserId?: string;
  initialLiked: boolean;
  initialLikeCount: number;
}

export default function ClientLikeButton({
  postId,
  postUserId,
  currentUserId,
  initialLiked,
  initialLikeCount,
}: ClientLikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!currentUserId || isLiking) return;

    setIsLiking(true);
    const supabase = createBrowserClient();

    try {
      if (isLiked) {
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', currentUserId)
          .eq('post_id', postId);

        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
        await supabase.from('likes').insert({
          user_id: currentUserId,
          post_id: postId,
        });

        // Create notification if not own post
        if (postUserId !== currentUserId) {
          await supabase.from('notifications').insert({
            user_id: postUserId,
            actor_id: currentUserId,
            type: 'like',
            post_id: postId,
          });
        }

        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={!currentUserId || isLiking}
      className={`
        flex items-center gap-2 font-mono text-sm transition-all
        ${isLiked ? 'text-gold' : 'text-silver/60 hover:text-gold'}
        ${!currentUserId ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${isLiking ? 'opacity-50' : ''}
      `}
    >
      <svg
        className="w-6 h-6"
        fill={isLiked ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span>{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
    </button>
  );
}
