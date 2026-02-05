import { Header } from '@/components/layout';
import { Feed } from '@/components/feed';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Feed | SIDEWAYS',
  description: 'Your cinematic feed',
};

export default async function FeedPage() {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  // Get user's likes and bookmarks if logged in
  let userLikes: string[] = [];
  let userBookmarks: string[] = [];

  if (user) {
    const [likesResult, bookmarksResult] = await Promise.all([
      supabase.from('likes').select('post_id').eq('user_id', user.id),
      supabase.from('bookmarks').select('post_id').eq('user_id', user.id),
    ]);

    userLikes = likesResult.data?.map((l) => l.post_id) || [];
    userBookmarks = bookmarksResult.data?.map((b) => b.post_id) || [];
  }

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-2xl mx-auto">
          <Feed
            currentUserId={user?.id}
            userLikes={userLikes}
            userBookmarks={userBookmarks}
          />
        </div>
      </main>
    </div>
  );
}
