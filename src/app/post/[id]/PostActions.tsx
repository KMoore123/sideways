'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase';
import { useToast } from '@/components/ui';

interface PostActionsProps {
  postId: string;
  imageUrl: string;
}

export default function PostActions({ postId, imageUrl }: PostActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const supabase = createBrowserClient();

      // Delete post from database
      const { error: deleteError } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      if (deleteError) throw deleteError;

      // Try to delete image from storage
      try {
        const url = new URL(imageUrl);
        const pathParts = url.pathname.split('/');
        const filePath = pathParts.slice(pathParts.indexOf('posts') + 1).join('/');

        if (filePath) {
          await supabase.storage.from('posts').remove([filePath]);
        }
      } catch {
        // Image deletion is not critical
      }

      showToast('Frame deleted', 'success');
      router.push('/feed');
      router.refresh();
    } catch (error) {
      console.error('Error deleting post:', error);
      showToast('Failed to delete frame', 'error');
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  if (showConfirm) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowConfirm(false)}
          disabled={isDeleting}
          className="text-silver/60 hover:text-silver font-mono text-xs transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-red-400 hover:text-red-300 font-mono text-xs transition-colors"
        >
          {isDeleting ? 'Deleting...' : 'Confirm'}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="text-silver/40 hover:text-red-400 transition-colors"
      title="Delete post"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
    </button>
  );
}
