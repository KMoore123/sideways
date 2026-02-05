import { Header } from '@/components/layout';

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile header skeleton */}
          <div className="border-b border-noir-400 pb-8 mb-8">
            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="skeleton w-24 h-24 rounded-full flex-shrink-0" />

              {/* Info */}
              <div className="flex-1 space-y-3">
                <div className="skeleton h-6 w-40" />
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-3 w-64" />

                {/* Stats */}
                <div className="flex gap-6 pt-2">
                  <div className="skeleton h-4 w-16" />
                  <div className="skeleton h-4 w-20" />
                  <div className="skeleton h-4 w-20" />
                </div>
              </div>
            </div>
          </div>

          {/* Grid skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '16/9' }} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
