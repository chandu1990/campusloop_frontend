"use client";

import { X } from "lucide-react";
import clsx from "clsx";
import { FileUpload } from "@/components/ui/FileUpload";
import type { PostMedia } from "@/lib/types";

function isVideoMedia(item: PostMedia) {
  return item.content_type.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogg)$/i.test(item.filename);
}

interface EditablePostMediaProps {
  media: PostMedia[];
  removedMediaIds: number[];
  newFiles: File[];
  onToggleRemove: (mediaId: number) => void;
  onNewFilesChange: (files: File[]) => void;
}

export function EditablePostMedia({
  media,
  removedMediaIds,
  newFiles,
  onToggleRemove,
  onNewFilesChange,
}: EditablePostMediaProps) {
  return (
    <div className="space-y-3">
      {media.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">Current media</p>
          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
            {media.map((item) => {
              if (!item.id) return null;
              const markedForRemoval = removedMediaIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={clsx(
                    "relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700",
                    markedForRemoval && "opacity-50 ring-2 ring-red-400"
                  )}
                >
                  {isVideoMedia(item) ? (
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full max-h-48 bg-black object-contain"
                    />
                  ) : (
                    <img src={item.url} alt={item.filename} className="w-full h-48 object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleRemove(item.id!)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                    title={markedForRemoval ? "Undo remove" : "Remove media"}
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {markedForRemoval && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="px-2 py-1 rounded bg-red-600 text-white text-xs font-medium">
                        Will be removed
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <FileUpload
        files={newFiles}
        onChange={onNewFilesChange}
        multiple
        label={media.length > 0 ? "Add or replace media" : "Add photos or videos"}
      />
    </div>
  );
}
