import { redirect } from 'next/navigation';
import { Header } from '@/components/layout';
import { ProfileHeader, ProfileGrid } from '@/components/profile';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Profile | SIDEWAYS',
  description: 'Your profile',
};

export default async function ProfilePage() {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  // Get posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  // Get follower count
  const { count: followerCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('following_id', user.id);

  // Get following count
  const { count: followingCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_id', user.id);

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-3xl mx-auto">
          <ProfileHeader
            profile={profile}
            isOwnProfile={true}
            currentUserId={user.id}
            postCount={posts?.length || 0}
            followerCount={followerCount || 0}
            followingCount={followingCount || 0}
          />

          <ProfileGrid posts={posts || []} username={profile.username} />
        </div>
      </main>
    </div>
  );
}
