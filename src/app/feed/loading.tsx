import { Header } from '@/components/layout';

function PostCardSkeleton() {
  return (
    <div className="bg-noir-100 border border-noir-400 overflow-hidden">
      {/* Image skeleton */}
      <div className="skeleton w-full" style={{ aspectRatio: '16/9' }} />

      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Author row */}
        <div className="flex items-center gap-3">
          <div className="skeleton w-8 h-8 rounded-full" />
          <div className="space-y-1.5">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-2.5 w-16" />
          </div>
        </div>

        {/* Caption */}
        <div className="space-y-1.5">
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-3/4" />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-noir-400">
          <div className="flex gap-4">
            <div className="skeleton h-5 w-12" />
            <div className="skeleton h-5 w-12" />
          </div>
          <div className="skeleton h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function FeedLoading() {
  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <PostCardSkeleton />
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      </main>
    </div>
  );
}
