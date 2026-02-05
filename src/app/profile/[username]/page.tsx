import { notFound } from 'next/navigation';
import { Header } from '@/components/layout';
import { ProfileHeader, ProfileGrid } from '@/components/profile';
import { createClient } from '@/lib/supabase/server';

interface ProfilePageProps {
  params: { username: string };
}

export async function generateMetadata({ params }: ProfilePageProps) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name')
    .eq('username', params.username)
    .single();

  if (!profile) {
    return { title: 'User Not Found | SIDEWAYS' };
  }

  return {
    title: `${profile.display_name || profile.username} | SIDEWAYS`,
    description: `View ${profile.username}'s cinematic frames on SIDEWAYS`,
  };
}

export default async function UserProfilePage({ params }: ProfilePageProps) {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  // Get profile by username
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', params.username)
    .single();

  if (!profile) {
    notFound();
  }

  // Get posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false });

  // Get follower count
  const { count: followerCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('following_id', profile.id);

  // Get following count
  const { count: followingCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_id', profile.id);

  // Check if current user is following this profile
  let isFollowing = false;
  if (user && user.id !== profile.id) {
    const { data: followData } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', profile.id)
      .single();

    isFollowing = !!followData;
  }

  const isOwnProfile = user?.id === profile.id;

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-3xl mx-auto">
          <ProfileHeader
            profile={profile}
            isOwnProfile={isOwnProfile}
            currentUserId={user?.id}
            initialFollowing={isFollowing}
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
