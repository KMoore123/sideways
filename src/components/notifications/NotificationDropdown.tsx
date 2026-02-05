'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase';
import { NotificationWithActor } from '@/types';

interface NotificationDropdownProps {
  currentUserId: string;
}

export default function NotificationDropdown({ currentUserId }: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationWithActor[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    setIsLoading(true);
    const supabase = createBrowserClient();

    try {
      const { data, error } = await supabase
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
        .eq('user_id', currentUserId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      setNotifications(data as unknown as NotificationWithActor[]);
      setUnreadCount(data?.filter((n) => !n.read).length || 0);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch on mount and when opened
  useEffect(() => {
    fetchNotifications();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [currentUserId]);

  // Mark all as read when opening
  const handleOpen = async () => {
    setIsOpen(!isOpen);

    if (!isOpen && unreadCount > 0) {
      const supabase = createBrowserClient();
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', currentUserId)
        .eq('read', false);

      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString();
  };

  const getNotificationText = (notification: NotificationWithActor) => {
    const actor = notification.actor as unknown as { username: string; display_name: string | null };
    const name = actor?.display_name || actor?.username || 'Someone';

    switch (notification.type) {
      case 'like':
        return <><strong className="text-silver">{name}</strong> liked your frame</>;
      case 'comment':
        return <><strong className="text-silver">{name}</strong> commented on your frame</>;
      case 'follow':
        return <><strong className="text-silver">{name}</strong> started following you</>;
      default:
        return 'New notification';
    }
  };

  const getNotificationLink = (notification: NotificationWithActor) => {
    if (notification.type === 'follow') {
      const actor = notification.actor as unknown as { username: string };
      return `/profile/${actor?.username}`;
    }
    return notification.post_id ? `/post/${notification.post_id}` : '/feed';
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleOpen}
        className="relative p-2 text-silver/60 hover:text-gold transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Unread badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-noir text-xs font-mono font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-noir-100 border border-noir-400 shadow-xl z-50 animate-fade-in">
          <div className="p-3 border-b border-noir-400 flex items-center justify-between">
            <h3 className="text-silver font-mono text-sm font-semibold">Notifications</h3>
            <Link
              href="/notifications"
              className="text-gold font-mono text-xs hover:underline"
              onClick={() => setIsOpen(false)}
            >
              View all
            </Link>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center">
                <p className="text-silver/50 font-mono text-sm">Loading...</p>
              </div>
            ) : notifications.length > 0 ? (
              notifications.slice(0, 10).map((notification) => {
                const actor = notification.actor as unknown as {
                  username: string;
                  avatar_url: string | null;
                };

                return (
                  <Link
                    key={notification.id}
                    href={getNotificationLink(notification)}
                    onClick={() => setIsOpen(false)}
                    className={`
                      flex items-start gap-3 p-3 hover:bg-noir-200 transition-colors
                      ${!notification.read ? 'bg-gold/5' : ''}
                    `}
                  >
                    {/* Actor avatar */}
                    <div className="w-8 h-8 rounded-full bg-noir-300 border border-noir-400 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {actor?.avatar_url ? (
                        <img
                          src={actor.avatar_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gold font-mono text-xs">
                          {actor?.username?.[0]?.toUpperCase() || '?'}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-silver/70 font-mono text-xs leading-relaxed">
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-silver/40 font-mono text-xs mt-1">
                        {formatTime(notification.created_at)}
                      </p>
                    </div>

                    {/* Post thumbnail */}
                    {notification.post && (
                      <div className="w-10 h-10 bg-noir-300 overflow-hidden flex-shrink-0">
                        <img
                          src={(notification.post as unknown as { image_url: string }).image_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </Link>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <svg
                  className="w-10 h-10 mx-auto text-silver/20 mb-3"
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
                <p className="text-silver/40 font-mono text-xs">No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
