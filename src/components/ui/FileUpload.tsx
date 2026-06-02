"use client";

import { useEffect, useMemo, useRef } from "react";
import { FileText, Upload, X, Image as ImageIcon } from "lucide-react";
import clsx from "clsx";

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  files: File[];
  onChange: (files: File[]) => void;
  label?: string;
  compact?: boolean;
}

function fileKind(file: File): "image" | "video" | "other" {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (/\.(jpe?g|png|gif|webp|heic|heif|bmp|svg)$/i.test(file.name)) return "image";
  if (/\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name)) return "video";
  return "other";
}

function fileKey(file: File, index: number) {
  return `${file.name}-${file.size}-${file.lastModified}-${index}`;
}

const PREVIEW_LIMIT = 5;

function attachmentSummary(files: File[]) {
  const images = files.filter((file) => fileKind(file) === "image").length;
  const videos = files.filter((file) => fileKind(file) === "video").length;
  const other = files.length - images - videos;

  const parts: string[] = [];
  if (images > 0) parts.push(`${images} photo${images === 1 ? "" : "s"}`);
  if (videos > 0) parts.push(`${videos} video${videos === 1 ? "" : "s"}`);
  if (other > 0) parts.push(`${other} file${other === 1 ? "" : "s"}`);

  return parts.join(", ");
}

export function FileUpload({
  accept = "image/*,video/*",
  multiple = false,
  files,
  onChange,
  label = "Add photos or videos",
  compact = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const previewUrls = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files]
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = multiple ? [...files, ...Array.from(incoming)] : [incoming[0]];
    onChange(next.filter(Boolean));
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    onChange([]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const showCompactSummary = files.length > PREVIEW_LIMIT;
  const visibleFiles = showCompactSummary ? [] : files;

  if (compact && files.length === 0) {
    return (
      <>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={label}
        >
          <ImageIcon className="w-5 h-5 text-slate-500" />
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={clsx(
          "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed",
          "border-slate-200 dark:border-slate-700 hover:border-brand-primary/50 hover:bg-brand-primary/5 transition-colors text-sm text-slate-500"
        )}
      >
        <Upload className="w-4 h-4" />
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      {files.length > 0 && showCompactSummary && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {files.length} attachments selected
            </p>
            <p className="truncate text-xs text-slate-500">{attachmentSummary(files)}</p>
          </div>
          <button
            type="button"
            onClick={clearAllFiles}
            className="shrink-0 text-sm font-medium text-red-600 hover:text-red-700"
          >
            Clear all
          </button>
        </div>
      )}

      {visibleFiles.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {visibleFiles.map((file, i) => {
            const kind = fileKind(file);
            const previewUrl = previewUrls[i];

            return (
              <div key={fileKey(file, i)} className="min-w-0">
                <div className="relative group w-full aspect-square overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {kind === "image" ? (
                    <img
                      src={previewUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : kind === "video" ? (
                    <video
                      src={previewUrl}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-2 text-slate-500">
                      <FileText className="h-5 w-5 shrink-0" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="absolute top-1 right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <p className="mt-1 truncate text-[11px] text-slate-500" title={file.name}>
                  {file.name}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
