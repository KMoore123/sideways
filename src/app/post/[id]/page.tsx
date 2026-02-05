import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout';
import { CommentList } from '@/components/comments';
import { createClient } from '@/lib/supabase/server';
import PostActions from './PostActions';
import PostImage from './PostImage';
import ClientLikeButton from './ClientLikeButton';
import PostShareButton from './PostShareButton';

interface PostPageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PostPageProps) {
  const supabase = await createClient();
  const { data: post } = await supabase
    .from('posts')
    .select('caption, profiles!posts_user_id_fkey(username)')
    .eq('id', params.id)
    .single();

  if (!post) {
    return { title: 'Post Not Found | SIDEWAYS' };
  }

  const profile = post.profiles as unknown as { username: string };

  return {
    title: `${profile.username}'s frame | SIDEWAYS`,
    description: post.caption || 'A cinematic frame on SIDEWAYS',
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  // Get post with author
  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      profiles!posts_user_id_fkey (
        id,
        username,
        display_name,
        avatar_url
      )
    `)
    .eq('id', params.id)
    .single();

  if (!post) {
    notFound();
  }

  // Get like count
  const { count: likeCount } = await supabase
    .from('likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', params.id);

  // Check if current user liked this post
  let isLiked = false;
  if (user) {
    const { data: likeData } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', user.id)
      .eq('post_id', params.id)
      .single();

    isLiked = !!likeData;
  }

  const profile = post.profiles as unknown as {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };

  const isOwnPost = user?.id === post.user_id;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back link */}
          <Link
            href="/feed"
            className="inline-flex items-center gap-2 text-silver/60 hover:text-gold font-mono text-sm mb-6 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to feed
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Image with Lightbox */}
            <div className="lg:col-span-2">
              <PostImage
                imageUrl={post.image_url}
                aspectRatio={post.aspect_ratio}
                caption={post.caption}
                filmSimulation={post.film_simulation}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 flex flex-col">
              <div className="bg-noir-100 border border-noir-400 p-5 flex-1 flex flex-col">
                {/* Author */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-noir-400">
                  <Link
                    href={`/profile/${profile.username}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden">
                      {profile.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gold font-mono text-sm">
                          {profile.username[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-silver font-mono text-sm group-hover:text-gold transition-colors">
                        {profile.display_name || profile.username}
                      </p>
                      <p className="text-silver/40 font-mono text-xs">
                        @{profile.username}
                      </p>
                    </div>
                  </Link>

                  {isOwnPost && (
                    <PostActions postId={post.id} imageUrl={post.image_url} />
                  )}
                </div>

                {/* Caption */}
                {post.caption && (
                  <p className="text-silver/80 font-mono text-sm mb-4 leading-relaxed">
                    {post.caption}
                  </p>
                )}

                {/* Meta info */}
                <div className="space-y-2 mb-4 text-xs font-mono text-silver/50">
                  {post.camera_info && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{post.camera_info}</span>
                    </div>
                  )}
                  {post.location && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{post.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(post.created_at)}</span>
                  </div>
                </div>

                {/* Like + Share */}
                <div className="flex items-center justify-between py-3 border-t border-b border-noir-400 mb-4">
                  <ClientLikeButton
                    postId={post.id}
                    postUserId={post.user_id}
                    currentUserId={user?.id}
                    initialLiked={isLiked}
                    initialLikeCount={likeCount || 0}
                  />
                  <PostShareButton postId={post.id} />
                </div>

                {/* Comments */}
                <div className="flex-1 overflow-hidden">
                  <h3 className="text-silver font-mono text-sm mb-4">Comments</h3>
                  <CommentList postId={post.id} postUserId={post.user_id} currentUserId={user?.id} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
