import { Header } from '@/components/layout';

export default function PostLoading() {
  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back link skeleton */}
          <div className="skeleton h-4 w-24 mb-6" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image skeleton */}
            <div className="lg:col-span-2">
              <div className="skeleton w-full" style={{ aspectRatio: '16/9' }} />
            </div>

            {/* Sidebar skeleton */}
            <div className="lg:col-span-1">
              <div className="bg-noir-100 border border-noir-400 p-5 space-y-4">
                {/* Author */}
                <div className="flex items-center gap-3 pb-4 border-b border-noir-400">
                  <div className="skeleton w-10 h-10 rounded-full" />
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

                {/* Meta */}
                <div className="space-y-2">
                  <div className="skeleton h-3 w-40" />
                  <div className="skeleton h-3 w-32" />
                </div>

                {/* Like button */}
                <div className="py-3 border-t border-b border-noir-400">
                  <div className="skeleton h-6 w-20" />
                </div>

                {/* Comments */}
                <div className="skeleton h-4 w-20" />
                <div className="space-y-3">
                  <div className="skeleton h-12 w-full" />
                  <div className="skeleton h-12 w-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
