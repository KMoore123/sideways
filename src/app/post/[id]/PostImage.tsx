'use client';

import { useState } from 'react';
import { Lightbox } from '@/components/ui';

interface PostImageProps {
  imageUrl: string;
  aspectRatio: string;
  caption?: string | null;
  filmSimulation?: string | null;
}

export default function PostImage({
  imageUrl,
  aspectRatio,
  caption,
  filmSimulation,
}: PostImageProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <>
      <div
        className="relative bg-black border border-noir-400 cursor-zoom-in group"
        onClick={() => setIsLightboxOpen(true)}
      >
        <img
          src={imageUrl}
          alt={caption || 'Cinematic frame'}
          className="w-full object-contain group-hover:opacity-95 transition-opacity"
          style={{
            aspectRatio:
              aspectRatio === '16:9'
                ? '16/9'
                : aspectRatio === '1.85:1'
                ? '1.85/1'
                : '2.39/1',
          }}
        />

        {/* Zoom hint */}
        <div className="absolute top-3 right-3 px-2 py-1 bg-noir/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs font-mono text-silver/70 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
            Click to expand
          </span>
        </div>

        {/* Film simulation badge */}
        {filmSimulation && (
          <div className="absolute bottom-3 left-3 px-2 py-1 bg-noir/80 backdrop-blur-sm border border-noir-400">
            <span className="text-xs font-mono text-gold">
              {filmSimulation}
            </span>
          </div>
        )}

        {/* Aspect ratio badge */}
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-noir/80 backdrop-blur-sm border border-noir-400">
          <span className="text-xs font-mono text-silver/70">
            {aspectRatio}
          </span>
        </div>
      </div>

      <Lightbox
        imageUrl={imageUrl}
        alt={caption || 'Cinematic frame'}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
      />
    </>
  );
}
