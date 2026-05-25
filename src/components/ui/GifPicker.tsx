"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

interface GifResult {
  id: string;
  url: string;
  preview: string;
  title: string;
}

interface GifPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (gifUrl: string) => void;
}

async function fetchGifs(query: string): Promise<GifResult[]> {
  const apiKey = process.env.NEXT_PUBLIC_GIPHY_API_KEY;
  if (!apiKey) return [];

  const endpoint = query.trim()
    ? `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&limit=12&rating=g`
    : `https://api.giphy.com/v1/gifs/trending?api_key=${apiKey}&limit=12&rating=g`;

  const response = await fetch(endpoint);
  if (!response.ok) return [];

  const data = await response.json();
  return (data.data || []).map((item: {
    id: string;
    title: string;
    images: { fixed_height_small: { url: string }; downsized_medium: { url: string } };
  }) => ({
    id: item.id,
    title: item.title,
    preview: item.images.fixed_height_small.url,
    url: item.images.downsized_medium.url,
  }));
}

export function GifPicker({ open, onClose, onSelect }: GifPickerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [pasteUrl, setPasteUrl] = useState("");
  const [gifs, setGifs] = useState<GifResult[]>([]);
  const [loading, setLoading] = useState(false);
  const hasApiKey = Boolean(process.env.NEXT_PUBLIC_GIPHY_API_KEY);

  useEffect(() => {
    if (!open) return;
    setPasteUrl("");
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !hasApiKey) return;

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        setGifs(await fetchGifs(query));
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [open, query, hasApiKey]);

  if (!open) return null;

  const submitPastedUrl = () => {
    const value = pasteUrl.trim();
    if (!value) return;
    onSelect(value);
    onClose();
  };

  return (
    <div
      ref={panelRef}
      className="absolute bottom-full left-0 mb-2 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-3 z-20"
    >
      {hasApiKey ? (
        <>
          <div className="flex items-center gap-2 mb-3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search GIFs..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
          </div>

          {loading ? (
            <div className="h-40 flex items-center justify-center text-sm text-slate-500">Loading GIFs...</div>
          ) : gifs.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-slate-500">No GIFs found</div>
          ) : (
            <div className="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto">
              {gifs.map((gif) => (
                <button
                  key={gif.id}
                  type="button"
                  onClick={() => {
                    onSelect(gif.url);
                    onClose();
                  }}
                  className="rounded-lg overflow-hidden hover:ring-2 hover:ring-brand-primary transition-all"
                >
                  <img src={gif.preview} alt={gif.title} className="w-full h-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">Paste a GIF link to add it to your message.</p>
          <input
            type="url"
            value={pasteUrl}
            onChange={(e) => setPasteUrl(e.target.value)}
            placeholder="Paste GIF link..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submitPastedUrl();
              }
            }}
          />
          <button
            type="button"
            onClick={submitPastedUrl}
            disabled={!pasteUrl.trim()}
            className="w-full py-2 rounded-lg bg-brand-primary text-white text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            Add GIF
          </button>
        </div>
      )}
    </div>
  );
}
