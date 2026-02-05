import { Header } from '@/components/layout';
import { createClient } from '@/lib/supabase/server';
import DiscoverContent from './DiscoverContent';

export const metadata = {
  title: 'Discover | SIDEWAYS',
  description: 'Discover cinematographers and their frames',
};

export default async function DiscoverPage() {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  // Get trending posts (most liked in last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: trendingPosts } = await supabase
    .from('posts')
    .select(`
      *,
      profiles!posts_user_id_fkey (
        id,
        username,
        display_name,
        avatar_url
      ),
      likes (count)
    `)
    .gte('created_at', sevenDaysAgo.toISOString())
    .order('created_at', { ascending: false })
    .limit(12);

  // Get popular users (most followers)
  const { data: popularProfiles } = await supabase
    .from('profiles')
    .select(`
      *,
      posts (count)
    `)
    .limit(10);

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <DiscoverContent
          trendingPosts={trendingPosts || []}
          popularProfiles={popularProfiles || []}
          currentUserId={user?.id}
        />
      </main>
    </div>
  );
}
