import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Saved Frames | SIDEWAYS',
  description: 'Your saved frames',
};

interface BookmarkWithPost {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
  post: {
    id: string;
    image_url: string;
    aspect_ratio: string;
    caption: string | null;
    film_simulation: string | null;
    profiles: {
      username: string;
      display_name: string | null;
    };
  } | null;
}

export default async function BookmarksPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get bookmarked posts
  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select(`
      *,
      post:posts (
        *,
        profiles!posts_user_id_fkey (
          id,
          username,
          display_name,
          avatar_url
        )
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-display font-bold text-silver tracking-wide mb-8">
            Saved Frames
          </h1>

          {bookmarks && bookmarks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarks.map((bookmark) => {
                const post = bookmark.post;
                if (!post) return null;

                return (
                  <Link
                    key={bookmark.id}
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
                        alt={post.caption || 'Saved frame'}
                        className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                      />

                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-noir/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-silver font-mono text-xs truncate">
                            @{post.profiles.username}
                          </p>
                        </div>
                      </div>

                      {/* Film simulation badge */}
                      {post.film_simulation && (
                        <div className="absolute top-2 left-2 px-2 py-1 bg-noir/70 backdrop-blur-sm">
                          <span className="text-xs font-mono text-gold">
                            {post.film_simulation}
                          </span>
                        </div>
                      )}

                      {/* Bookmark icon */}
                      <div className="absolute top-2 right-2">
                        <svg
                          className="w-5 h-5 text-gold"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="inline-block p-8 border border-dashed border-noir-400">
                <svg
                  className="w-12 h-12 mx-auto text-silver/30 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
                <p className="text-silver/50 font-mono text-sm">
                  No saved frames yet
                </p>
                <p className="text-silver/30 font-mono text-xs mt-2">
                  Bookmark frames to see them here
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
