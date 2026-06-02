"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { PostCard } from "@/components/feed/PostCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FileUpload } from "@/components/ui/FileUpload";
import { useAuth } from "@/contexts/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Post } from "@/lib/types";

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const highlightedPostId = Number(searchParams.get("post") || "");
  const { token, user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = async () => {
    if (!token) return;

    try {
      const { data } = await api.getPosts(token);
      setPosts(data);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return;
      setError("Could not load the feed. Check that the backend is running on port 3001.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !token) return;

    setLoading(true);
    loadPosts();
  }, [token, authLoading]);

  useEffect(() => {
    if (authLoading || !token || loading || !highlightedPostId) return;

    const element = document.getElementById(`post-${highlightedPostId}`);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [authLoading, token, loading, highlightedPostId, posts]);

  const handleCreatePost = async () => {
    if (!token || (!newPost.trim() && mediaFiles.length === 0)) return;
    setPosting(true);
    try {
      await api.createPost(token, newPost, mediaFiles.length > 0 ? mediaFiles : undefined);
      setNewPost("");
      setMediaFiles([]);
      await loadPosts();
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: number) => {
    if (!token) return;
    await api.likePost(token, postId);
    await loadPosts();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !token) return null;

  return (
    <DashboardLayout>
      <DashboardPageShell
        title="Community Feed"
        subtitle="Share updates, photos, and moments with your community."
      >
        <Card className="p-5 sm:p-6 mb-6">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share something with your community..."
            className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/50 min-h-[120px] sm:min-h-[140px] text-[15px] leading-relaxed"
          />
          <FileUpload
            files={mediaFiles}
            onChange={setMediaFiles}
            multiple
            label="Attach photos or videos"
          />
          <div className="flex justify-end mt-3">
            <Button
              onClick={handleCreatePost}
              disabled={posting || (!newPost.trim() && mediaFiles.length === 0)}
              size="sm"
            >
              {posting ? "Posting..." : "Post"}
            </Button>
          </div>
        </Card>

        {error && (
          <Card className="p-4 mb-6 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm">
            {error}
          </Card>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-slate-500">No posts yet. Be the first to share something with your community.</p>
          </Card>
        ) : (
          <div className="space-y-5">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                token={token}
                currentUserId={user.id}
                highlighted={post.id === highlightedPostId}
                onLike={() => handleLike(post.id)}
                onUpdate={loadPosts}
              />
            ))}
          </div>
        )}
      </DashboardPageShell>
    </DashboardLayout>
  );
}
