'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { PostWithAuthor } from '@/types';
import { BookmarkButton, ShareButton } from '@/components/ui';

interface PostCardProps {
  post: PostWithAuthor;
  currentUserId?: string;
  initialLiked?: boolean;
  initialLikeCount?: number;
  initialBookmarked?: boolean;
}

export default function PostCard({
  post,
  currentUserId,
  initialLiked = false,
  initialLikeCount = 0,
  initialBookmarked = false,
}: PostCardProps) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (!currentUserId || isLiking) return;

    setIsLiking(true);
    const supabase = createBrowserClient();

    try {
      if (isLiked) {
        // Unlike
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', currentUserId)
          .eq('post_id', post.id);

        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
        // Like
        await supabase.from('likes').insert({
          user_id: currentUserId,
          post_id: post.id,
        });

        // Create notification if not own post
        if (post.user_id !== currentUserId) {
          await supabase.from('notifications').insert({
            user_id: post.user_id,
            actor_id: currentUserId,
            type: 'like',
            post_id: post.id,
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <article className="bg-noir-100 border border-noir-400 overflow-hidden animate-fade-in">
      {/* Image - clickable to go to post */}
      <Link href={`/post/${post.id}`} className="block relative bg-black">
        <img
          src={post.image_url}
          alt={post.caption || 'Cinematic frame'}
          className="w-full object-contain hover:opacity-95 transition-opacity"
          style={{
            aspectRatio:
              post.aspect_ratio === '16:9'
                ? '16/9'
                : post.aspect_ratio === '1.85:1'
                ? '1.85/1'
                : '2.39/1',
          }}
        />

        {/* Film simulation badge */}
        {post.film_simulation && (
          <div className="absolute bottom-3 left-3 px-2 py-1 bg-noir/80 backdrop-blur-sm border border-noir-400">
            <span className="text-xs font-mono text-gold">
              {post.film_simulation}
            </span>
          </div>
        )}

        {/* Aspect ratio badge */}
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-noir/80 backdrop-blur-sm border border-noir-400">
          <span className="text-xs font-mono text-silver/70">
            {post.aspect_ratio}
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Author row */}
        <div className="flex items-center justify-between mb-3">
          <Link
            href={`/profile/${post.profiles.username}`}
            className="flex items-center gap-3 group"
          >
            <div className="w-8 h-8 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden">
              {post.profiles.avatar_url ? (
                <img
                  src={post.profiles.avatar_url}
                  alt={post.profiles.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-gold font-mono text-sm">
                  {post.profiles.username[0].toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="text-silver font-mono text-sm group-hover:text-gold transition-colors">
                {post.profiles.display_name || post.profiles.username}
              </p>
              <p className="text-silver/40 font-mono text-xs">
                @{post.profiles.username}
              </p>
            </div>
          </Link>

          <span className="text-silver/40 font-mono text-xs">
            {formatDate(post.created_at)}
          </span>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="text-silver/80 font-mono text-sm mb-3 leading-relaxed">
            {post.caption}
          </p>
        )}

        {/* Meta info */}
        {(post.camera_info || post.location) && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-xs font-mono text-silver/50">
            {post.camera_info && (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {post.camera_info}
              </span>
            )}
            {post.location && (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {post.location}
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {post.post_tags && post.post_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.post_tags.map((pt: any) => (
              <Link
                key={pt.tags?.name || pt.tags?.id}
                href={`/tag/${pt.tags?.name}`}
                className="text-xs font-mono text-gold/70 hover:text-gold transition-colors"
              >
                #{pt.tags?.name}
              </Link>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-noir-400">
          <div className="flex items-center gap-4">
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
                className="w-5 h-5"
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
              <span>{likeCount}</span>
            </button>

            <Link
              href={`/post/${post.id}`}
              className="flex items-center gap-2 text-silver/60 hover:text-gold font-mono text-sm transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span>{post.comments?.[0]?.count || 0}</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <ShareButton postId={post.id} />
            <BookmarkButton
              postId={post.id}
              currentUserId={currentUserId}
              initialBookmarked={initialBookmarked}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
