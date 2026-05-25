import type { PostMedia } from "@/lib/types";

function isVideoMedia(item: PostMedia) {
  return item.content_type.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogg)$/i.test(item.filename);
}

interface PostMediaGalleryProps {
  media: PostMedia[];
}

export function PostMediaGallery({ media }: PostMediaGalleryProps) {
  if (media.length === 0) return null;

  return (
    <div
      className={`grid gap-2 mb-4 rounded-xl overflow-hidden ${
        media.length > 1 ? "grid-cols-2" : "grid-cols-1"
      }`}
    >
      {media.map((item) =>
        isVideoMedia(item) ? (
          <video
            key={item.url}
            src={item.url}
            controls
            playsInline
            preload="metadata"
            className="w-full max-h-96 rounded-xl bg-black object-contain"
          />
        ) : (
          <img
            key={item.url}
            src={item.url}
            alt={item.filename}
            className="w-full h-48 object-cover rounded-xl"
          />
        )
      )}
    </div>
  );
}

function mediaFromUrls(urls: string[]): PostMedia[] {
  return urls.map((url) => ({
    url,
    content_type: /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) ? "video/mp4" : "image/jpeg",
    filename: url.split("/").pop() || "media",
  }));
}

export function resolvePostMedia(media?: PostMedia[], mediaUrls?: string[]): PostMedia[] {
  if (media && media.length > 0) return media;
  if (mediaUrls && mediaUrls.length > 0) return mediaFromUrls(mediaUrls);
  return [];
}
