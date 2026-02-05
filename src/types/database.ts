export type AspectRatio = '16:9' | '1.85:1' | '2.39:1';

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  image_url: string;
  aspect_ratio: AspectRatio;
  film_simulation: string | null;
  caption: string | null;
  camera_info: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  text: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export type NotificationType = 'like' | 'comment' | 'follow';

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string;
  type: NotificationType;
  post_id: string | null;
  comment_id: string | null;
  read: boolean;
  created_at: string;
}

export interface NotificationWithActor extends Notification {
  actor: Profile;
  post?: Post;
}

export interface Bookmark {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  created_at: string;
}

export interface PostTag {
  id: string;
  post_id: string;
  tag_id: string;
}

// Extended types with relations
export interface PostWithAuthor extends Post {
  profiles: Profile;
  likes: { count: number }[];
  comments: { count: number }[];
  post_tags?: { tags: Tag }[];
}

export interface CommentWithAuthor extends Comment {
  profiles: Profile;
}

// Database schema type for Supabase
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
      };
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Post, 'id' | 'user_id' | 'created_at'>>;
      };
      likes: {
        Row: Like;
        Insert: Omit<Like, 'id' | 'created_at'>;
        Update: never;
      };
      comments: {
        Row: Comment;
        Insert: Omit<Comment, 'id' | 'created_at'>;
        Update: Partial<Pick<Comment, 'text'>>;
      };
      follows: {
        Row: Follow;
        Insert: Omit<Follow, 'id' | 'created_at'>;
        Update: never;
      };
      notifications: {
        Row: Notification;
        Insert: Omit<Notification, 'id' | 'created_at' | 'read'>;
        Update: Partial<Pick<Notification, 'read'>>;
      };
      bookmarks: {
        Row: Bookmark;
        Insert: Omit<Bookmark, 'id' | 'created_at'>;
        Update: never;
      };
      tags: {
        Row: Tag;
        Insert: Omit<Tag, 'id' | 'created_at'>;
        Update: Partial<Pick<Tag, 'name'>>;
      };
      post_tags: {
        Row: PostTag;
        Insert: Omit<PostTag, 'id'>;
        Update: never;
      };
    };
    Enums: {
      aspect_ratio: AspectRatio;
    };
  };
}
