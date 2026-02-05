'use client';

import { ShareButton } from '@/components/ui';

export default function PostShareButton({ postId }: { postId: string }) {
  return <ShareButton postId={postId} size="md" />;
}
