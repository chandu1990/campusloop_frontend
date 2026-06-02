"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PostMedia } from "@/lib/types";

function isVideoMedia(item: PostMedia) {
  return item.content_type.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogg)$/i.test(item.filename);
}

interface PostMediaGalleryProps {
  media: PostMedia[];
}

export function PostMediaGallery({ media }: PostMediaGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  if (media.length === 0) return null;

  // Preload adjacent images
  useEffect(() => {
    const preloadImages = () => {
      const nextIndex = (currentIndex + 1) % media.length;
      const prevIndex = currentIndex === 0 ? media.length - 1 : currentIndex - 1;
      
      [nextIndex, prevIndex].forEach(index => {
        const item = media[index];
        if (!isVideoMedia(item)) {
          const img = new Image();
          img.src = item.url;
        }
      });
    };

    preloadImages();
  }, [currentIndex, media]);

  const goToPrevious = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const goToNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const currentItem = media[currentIndex];
  const showNavigation = media.length > 1;

  return (
    <div className="relative mb-4 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900">
      {/* Main Media Display */}
      <div className="relative w-full">
        <div className="transition-opacity duration-300" style={{ opacity: isTransitioning ? 0.7 : 1 }}>
          {isVideoMedia(currentItem) ? (
            <video
              key={`video-${currentIndex}`}
              src={currentItem.url}
              controls
              playsInline
              preload="metadata"
              className="w-full max-h-[min(600px,75vh)] object-contain bg-black"
            />
          ) : (
            <img
              key={`image-${currentIndex}`}
              src={currentItem.url}
              alt={currentItem.filename}
              loading="eager"
              className="w-full max-h-[min(600px,75vh)] object-contain"
            />
          )}
        </div>

        {/* Navigation Buttons */}
        {showNavigation && (
          <>
            <button
              onClick={goToPrevious}
              disabled={isTransitioning}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-900 transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6 text-slate-900 dark:text-white" />
            </button>
            <button
              onClick={goToNext}
              disabled={isTransitioning}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-900 transition-all hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6 text-slate-900 dark:text-white" />
            </button>
          </>
        )}

        {/* Counter */}
        {showNavigation && (
          <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-sm font-medium">
            {currentIndex + 1} / {media.length}
          </div>
        )}
      </div>

      {/* Thumbnail Dots */}
      {showNavigation && (
        <div className="flex items-center justify-center gap-2 py-3 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          {media.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (!isTransitioning) {
                  setIsTransitioning(true);
                  setCurrentIndex(index);
                  setTimeout(() => setIsTransitioning(false), 300);
                }
              }}
              disabled={isTransitioning}
              className={`transition-all ${
                index === currentIndex
                  ? "w-8 h-2 bg-brand-primary rounded-full"
                  : "w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full hover:bg-brand-primary/60"
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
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
