import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Notifications | SIDEWAYS',
  description: 'Your notifications',
};

export default async function NotificationsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Mark all as read
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', user.id)
    .eq('read', false);

  // Get notifications
  const { data: notifications } = await supabase
    .from('notifications')
    .select(`
      *,
      actor:profiles!notifications_actor_id_fkey (
        id,
        username,
        display_name,
        avatar_url
      ),
      post:posts (
        id,
        image_url
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-display font-bold text-silver tracking-wide mb-8">
            Notifications
          </h1>

          {notifications && notifications.length > 0 ? (
            <div className="space-y-2">
              {notifications.map((notification) => {
                const actor = notification.actor;
                const post = notification.post;

                let text = '';
                let link = '/feed';

                switch (notification.type) {
                  case 'like':
                    text = 'liked your frame';
                    link = post ? `/post/${post.id}` : '/feed';
                    break;
                  case 'comment':
                    text = 'commented on your frame';
                    link = post ? `/post/${post.id}` : '/feed';
                    break;
                  case 'follow':
                    text = 'started following you';
                    link = `/profile/${actor.username}`;
                    break;
                }

                return (
                  <Link
                    key={notification.id}
                    href={link}
                    className="flex items-center gap-4 p-4 bg-noir-100 border border-noir-400 hover:border-gold/30 transition-all"
                  >
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {actor.avatar_url ? (
                        <img
                          src={actor.avatar_url}
                          alt={actor.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gold font-mono">
                          {actor.username[0].toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-silver/80 font-mono text-sm">
                        <span className="text-silver font-semibold">
                          {actor.display_name || actor.username}
                        </span>{' '}
                        {text}
                      </p>
                      <p className="text-silver/40 font-mono text-xs mt-1">
                        {formatTime(notification.created_at)}
                      </p>
                    </div>

                    {/* Post thumbnail */}
                    {post && (
                      <div className="w-14 h-14 bg-noir-300 overflow-hidden flex-shrink-0">
                        <img
                          src={post.image_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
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
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                <p className="text-silver/50 font-mono text-sm">
                  No notifications yet
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
