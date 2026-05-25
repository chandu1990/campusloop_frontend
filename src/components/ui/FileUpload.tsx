"use client";

import { useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import clsx from "clsx";

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  files: File[];
  onChange: (files: File[]) => void;
  label?: string;
  compact?: boolean;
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

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = multiple ? [...files, ...Array.from(incoming)] : [incoming[0]];
    onChange(next.filter(Boolean));
  };

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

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
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => addFiles(e.target.files)} />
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
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => addFiles(e.target.files)} />

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, i) => (
            <div key={`${file.name}-${i}`} className="relative group">
              {file.type.startsWith("image/") ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-500 p-2 text-center">
                  {file.name.slice(0, 12)}...
                </div>
              )}
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
