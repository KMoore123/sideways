'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase';
import { Button } from '@/components/ui';

interface CommentFormProps {
  postId: string;
  postUserId?: string;
  currentUserId: string;
  onCommentAdded: () => void;
}

export default function CommentForm({ postId, postUserId, currentUserId, onCommentAdded }: CommentFormProps) {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!text.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const supabase = createBrowserClient();

      const { data: comment, error: insertError } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: currentUserId,
          text: text.trim(),
        })
        .select('id')
        .single();

      if (insertError) throw insertError;

      // Create notification if not own post
      if (postUserId && postUserId !== currentUserId && comment) {
        await supabase.from('notifications').insert({
          user_id: postUserId,
          actor_id: currentUserId,
          type: 'comment',
          post_id: postId,
          comment_id: comment.id,
        });
      }

      setText('');
      onCommentAdded();
    } catch (err) {
      setError('Failed to post comment');
      console.error('Error posting comment:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-noir-400 pt-4">
      {error && (
        <p className="text-red-400 text-xs font-mono mb-2">{error}</p>
      )}
      <div className="flex gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          maxLength={1000}
          className="
            flex-1 px-4 py-2
            bg-noir-200 border border-noir-400
            text-silver placeholder-silver/40
            font-mono text-sm
            transition-all duration-200
            focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30
          "
        />
        <Button
          type="submit"
          size="sm"
          disabled={!text.trim() || isSubmitting}
          isLoading={isSubmitting}
        >
          Post
        </Button>
      </div>
    </form>
  );
}
