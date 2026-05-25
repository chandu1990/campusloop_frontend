import { Avatar } from "@/components/ui/Avatar";
import { PostMediaGallery, resolvePostMedia } from "@/components/feed/PostMediaGallery";
import type { Post } from "@/lib/types";

interface SharedPostEmbedProps {
  post: Post;
}

export function SharedPostEmbed({ post }: SharedPostEmbedProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Avatar name={post.user.full_name} src={post.user.profile_photo_url} size="sm" />
        <div>
          <p className="font-medium text-sm">{post.user.full_name}</p>
          <p className="text-xs text-slate-500 capitalize">{post.user.role}</p>
        </div>
      </div>

      {post.content && (
        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap mb-3">
          {post.content}
        </p>
      )}

      <PostMediaGallery media={resolvePostMedia(post.media, post.media_urls)} />
    </div>
  );
}
