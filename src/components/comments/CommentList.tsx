'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { CommentWithAuthor } from '@/types';
import CommentForm from './CommentForm';

interface CommentListProps {
  postId: string;
  postUserId?: string;
  currentUserId?: string;
  initialComments?: CommentWithAuthor[];
}

export default function CommentList({ postId, postUserId, currentUserId, initialComments = [] }: CommentListProps) {
  const [comments, setComments] = useState<CommentWithAuthor[]>(initialComments);
  const [isLoading, setIsLoading] = useState(initialComments.length === 0);

  const fetchComments = useCallback(async () => {
    const supabase = createBrowserClient();

    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          profiles!comments_user_id_fkey (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setComments(data as unknown as CommentWithAuthor[]);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (initialComments.length === 0) {
      fetchComments();
    }
  }, [fetchComments, initialComments.length]);

  const handleDelete = async (commentId: string) => {
    const supabase = createBrowserClient();

    try {
      await supabase.from('comments').delete().eq('id', commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <p className="text-silver/50 font-mono text-sm">Loading comments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Comments list */}
      {comments.length > 0 ? (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3 group">
              {/* Avatar */}
              <Link href={`/profile/${comment.profiles.username}`}>
                <div className="w-8 h-8 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {comment.profiles.avatar_url ? (
                    <img
                      src={comment.profiles.avatar_url}
                      alt={comment.profiles.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gold font-mono text-xs">
                      {comment.profiles.username[0].toUpperCase()}
                    </span>
                  )}
                </div>
              </Link>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/profile/${comment.profiles.username}`}
                    className="text-silver font-mono text-sm hover:text-gold transition-colors"
                  >
                    {comment.profiles.display_name || comment.profiles.username}
                  </Link>
                  <span className="text-silver/40 font-mono text-xs">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-silver/80 font-mono text-sm mt-1 break-words">
                  {comment.text}
                </p>
              </div>

              {/* Delete button (own comments only) */}
              {currentUserId === comment.user_id && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="opacity-0 group-hover:opacity-100 text-silver/40 hover:text-red-400 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-silver/40 font-mono text-sm text-center py-4">
          No comments yet. Be the first.
        </p>
      )}

      {/* Comment form */}
      {currentUserId && (
        <CommentForm
          postId={postId}
          postUserId={postUserId}
          currentUserId={currentUserId}
          onCommentAdded={fetchComments}
        />
      )}
    </div>
  );
}
