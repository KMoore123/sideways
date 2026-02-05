import Link from 'next/link';
import { Header } from '@/components/layout';
import { createClient } from '@/lib/supabase/server';

interface TagPageProps {
  params: { name: string };
}

export async function generateMetadata({ params }: TagPageProps) {
  return {
    title: `#${params.name} | SIDEWAYS`,
    description: `Browse frames tagged with #${params.name}`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const supabase = await createClient();
  const tagName = decodeURIComponent(params.name).toLowerCase();

  // Get tag
  const { data: tag } = await supabase
    .from('tags')
    .select('id, name')
    .eq('name', tagName)
    .single();

  let posts: any[] = [];

  if (tag) {
    // Get posts with this tag
    const { data: postTags } = await supabase
      .from('post_tags')
      .select(`
        post_id,
        posts (
          id,
          image_url,
          aspect_ratio,
          caption,
          film_simulation,
          created_at,
          profiles!posts_user_id_fkey (
            username,
            display_name
          )
        )
      `)
      .eq('tag_id', tag.id)
      .order('created_at', { ascending: false })
      .limit(50);

    posts = (postTags || []).map((pt: any) => pt.posts).filter(Boolean);
  }

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          {/* Tag header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-gold tracking-wide">
              #{tagName}
            </h1>
            <p className="text-silver/50 font-mono text-sm mt-2">
              {posts.length} {posts.length === 1 ? 'frame' : 'frames'}
            </p>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {posts.map((post: any) => {
                const profile = post.profiles as any;

                return (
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

                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-noir/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-silver font-mono text-xs truncate">
                            @{profile?.username}
                          </p>
                        </div>
                      </div>

                      {/* Film sim badge */}
                      {post.film_simulation && (
                        <div className="absolute top-2 left-2 px-2 py-1 bg-noir/70 backdrop-blur-sm">
                          <span className="text-xs font-mono text-gold">{post.film_simulation}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="inline-block p-8 border border-dashed border-noir-400">
                <p className="text-silver/50 font-mono text-sm">
                  No frames with this tag yet
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
