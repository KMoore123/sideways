'use client';

import Link from 'next/link';
import { Post } from '@/types';

interface ProfileGridProps {
  posts: Post[];
  username: string;
}

export default function ProfileGrid({ posts, username }: ProfileGridProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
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
          <p className="text-silver/50 font-mono text-sm">
            No frames yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {posts.map((post) => (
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

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-noir/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="flex items-center gap-6 text-silver font-mono text-sm">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Film simulation badge */}
            {post.film_simulation && (
              <div className="absolute bottom-2 left-2 px-2 py-1 bg-noir/80 backdrop-blur-sm">
                <span className="text-xs font-mono text-gold">
                  {post.film_simulation}
                </span>
              </div>
            )}

            {/* Aspect ratio badge */}
            <div className="absolute bottom-2 right-2 px-2 py-1 bg-noir/80 backdrop-blur-sm">
              <span className="text-xs font-mono text-silver/70">
                {post.aspect_ratio}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
