import { Header } from '@/components/layout';

export default function DiscoverLoading() {
  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          <div className="skeleton h-8 w-32 mb-8" />

          {/* Search bar skeleton */}
          <div className="skeleton h-12 w-full mb-8" />

          {/* Grid skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '16/9' }} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
