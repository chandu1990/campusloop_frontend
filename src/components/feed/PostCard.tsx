"use client";

import { useState, useEffect } from "react";
import { Heart, MessageCircle, Share2, Link2, Repeat2, MoreHorizontal, Pencil, Trash2, Flag } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CommentComposer } from "@/components/feed/CommentComposer";
import { PostMediaGallery, resolvePostMedia } from "@/components/feed/PostMediaGallery";
import { SharedPostEmbed } from "@/components/feed/SharedPostEmbed";
import { EditablePostMedia } from "@/components/feed/EditablePostMedia";
import { ReportPostModal } from "@/components/feed/ReportPostModal";
import { api } from "@/lib/api";
import { copyPostLink } from "@/lib/share";
import type { Comment, Post } from "@/lib/types";

interface PostCardProps {
  post: Post;
  token: string;
  currentUserId: number;
  highlighted?: boolean;
  onLike?: () => void;
  onUpdate?: () => void;
}

export function PostCard({
  post,
  token,
  currentUserId,
  highlighted = false,
  onLike,
  onUpdate,
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentGifUrl, setCommentGifUrl] = useState<string | null>(null);
  const [shareText, setShareText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [submittingShare, setSubmittingShare] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [copyingLink, setCopyingLink] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [hasReported, setHasReported] = useState(post.reported_by_current_user ?? false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [removedMediaIds, setRemovedMediaIds] = useState<number[]>([]);
  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canManage = post.user.id === currentUserId;
  const canReport = post.user.id !== currentUserId && !hasReported;

  useEffect(() => {
    setHasReported(post.reported_by_current_user ?? false);
  }, [post.id, post.reported_by_current_user]);

  const timeAgo = new Date(post.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const loadComments = async () => {
    const { data } = await api.getComments(token, post.id);
    setComments(data);
    setCommentsLoaded(true);
  };

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (next && !commentsLoaded) {
      await loadComments();
    }
  };

  const handleAddComment = async () => {
    if ((!commentText.trim() && !commentGifUrl) || submittingComment) return;

    setSubmittingComment(true);
    try {
      const { comment } = await api.createComment(
        token,
        post.id,
        commentText.trim(),
        commentGifUrl || undefined
      );
      setComments((prev) => [...prev, comment]);
      setCommentText("");
      setCommentGifUrl(null);
      setCommentsLoaded(true);
      if (!showComments) setShowComments(true);
      onUpdate?.();
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    if (submittingShare) return;

    setSubmittingShare(true);
    try {
      await api.sharePost(token, post.id, shareText.trim() || undefined);
      setShareText("");
      setShowShare(false);
      setShareMessage("Reposted to the community feed under your name.");
      onUpdate?.();
      setTimeout(() => setShareMessage(null), 4000);
    } finally {
      setSubmittingShare(false);
    }
  };

  const handleCopyLink = async () => {
    if (copyingLink) return;

    setCopyingLink(true);
    try {
      await copyPostLink(post.id);
      setShareMessage("Link copied. Paste it in WhatsApp, email, or anywhere else.");
      setTimeout(() => setShareMessage(null), 4000);
    } catch {
      setShareMessage("Could not copy the link. Please try again.");
      setTimeout(() => setShareMessage(null), 4000);
    } finally {
      setCopyingLink(false);
    }
  };

  const handleSaveEdit = async () => {
    if (savingEdit) return;

    const remainingMediaCount =
      resolvePostMedia(post.media, post.media_urls).filter(
        (item) => item.id && !removedMediaIds.includes(item.id)
      ).length + newMediaFiles.length;

    if (!post.shared_post && !editContent.trim() && remainingMediaCount === 0) return;

    setSavingEdit(true);
    try {
      await api.updatePost(token, post.id, {
        content: editContent.trim(),
        newFiles: post.shared_post ? undefined : newMediaFiles,
        removeMediaIds: post.shared_post ? undefined : removedMediaIds,
      });
      setIsEditing(false);
      setShowMenu(false);
      setRemovedMediaIds([]);
      setNewMediaFiles([]);
      setShareMessage("Post updated.");
      onUpdate?.();
      setTimeout(() => setShareMessage(null), 3000);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;

    const label = post.shared_post ? "this repost" : "this post";
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      await api.deletePost(token, post.id);
      setShowMenu(false);
      onUpdate?.();
    } finally {
      setDeleting(false);
    }
  };

  const handleReport = async (reason: string) => {
    await api.createReport(token, {
      reportable_type: "Post",
      reportable_id: post.id,
      reason,
    });
    setHasReported(true);
    setShareMessage("Report submitted. Admins will review this post.");
    setTimeout(() => setShareMessage(null), 4000);
  };

  const startReporting = () => {
    setShowMenu(false);
    setShowReportModal(true);
  };

  const startEditing = () => {
    setEditContent(post.content);
    setRemovedMediaIds([]);
    setNewMediaFiles([]);
    setIsEditing(true);
    setShowMenu(false);
  };

  const cancelEditing = () => {
    setEditContent(post.content);
    setRemovedMediaIds([]);
    setNewMediaFiles([]);
    setIsEditing(false);
  };

  const toggleRemoveMedia = (mediaId: number) => {
    setRemovedMediaIds((prev) =>
      prev.includes(mediaId) ? prev.filter((id) => id !== mediaId) : [...prev, mediaId]
    );
  };

  return (
    <>
    <Card
      id={`post-${post.id}`}
      className={`p-5 sm:p-6 mb-0 transition-shadow ${
        highlighted ? "ring-2 ring-brand-primary shadow-lg" : ""
      }`}
    >
      <div className="flex items-start gap-3 mb-4">
        <Avatar name={post.user.full_name} src={post.user.profile_photo_url} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{post.user.full_name}</p>
          <p className="text-xs text-slate-500 capitalize">
            {post.user.role} · {timeAgo}
            {post.shared_post && " · Reposted"}
          </p>
        </div>

        {(canManage || canReport || (post.user.id !== currentUserId && hasReported)) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              title="Post options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-10 cursor-default"
                  aria-label="Close menu"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 mt-1 w-44 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-20 py-1">
                  {canManage && (
                    <>
                      <button
                        onClick={startEditing}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                        {deleting ? "Deleting..." : "Delete"}
                      </button>
                    </>
                  )}
                  {canReport && (
                    <button
                      onClick={startReporting}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Flag className="w-4 h-4" />
                      Report post
                    </button>
                  )}
                  {post.user.id !== currentUserId && hasReported && (
                    <p className="px-4 py-2 text-sm text-slate-500">Already reported</p>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mb-4 space-y-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder={post.shared_post ? "Edit your repost note..." : "Edit your post..."}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/50 min-h-[100px] text-sm"
          />

          {post.shared_post ? (
            <SharedPostEmbed post={post.shared_post} />
          ) : (
            <EditablePostMedia
              media={resolvePostMedia(post.media, post.media_urls)}
              removedMediaIds={removedMediaIds}
              newFiles={newMediaFiles}
              onToggleRemove={toggleRemoveMedia}
              onNewFilesChange={setNewMediaFiles}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={cancelEditing}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveEdit} disabled={savingEdit}>
              {savingEdit ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      ) : post.shared_post ? (
        <>
          {post.content && (
            <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap mb-4">{post.content}</p>
          )}
          <SharedPostEmbed post={post.shared_post} />
        </>
      ) : (
        <>
          <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap mb-4">{post.content}</p>
          <PostMediaGallery media={resolvePostMedia(post.media, post.media_urls)} />
        </>
      )}

      {post.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.hashtags.map((tag) => (
            <span key={tag} className="text-sm text-brand-primary">#{tag}</span>
          ))}
        </div>
      )}

      {shareMessage && (
        <p className="text-sm text-green-600 dark:text-green-400 mb-3">{shareMessage}</p>
      )}

      <div className="flex items-center gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onLike}
          className={`flex items-center gap-2 text-sm transition-colors ${
            post.liked_by_current_user ? "text-red-500" : "text-slate-500 hover:text-red-500"
          }`}
        >
          <Heart className={`w-4 h-4 ${post.liked_by_current_user ? "fill-current" : ""}`} />
          {post.likes_count}
        </button>
        <button
          onClick={toggleComments}
          className={`flex items-center gap-2 text-sm transition-colors ${
            showComments ? "text-brand-primary" : "text-slate-500 hover:text-brand-primary"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          {post.comments_count}
        </button>
        <button
          onClick={() => setShowShare((prev) => !prev)}
          className={`flex items-center gap-2 text-sm transition-colors ${
            showShare ? "text-brand-primary" : "text-slate-500 hover:text-brand-primary"
          }`}
        >
          <Share2 className="w-4 h-4" />
          {post.shares_count}
        </button>
      </div>

      {showShare && (
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
            <p className="font-medium text-slate-800 dark:text-slate-200 mb-1">How sharing works</p>
            <p>
              <strong>Repost</strong> publishes this post again on the community feed under your name,
              like LinkedIn or Facebook.
            </p>
            <p className="mt-2">
              <strong>Copy link</strong> gives you a URL to paste in WhatsApp, email, or anywhere else.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            disabled={copyingLink}
            className="w-full sm:w-auto"
          >
            <Link2 className="w-4 h-4 mr-2" />
            {copyingLink ? "Copying..." : "Copy link"}
          </Button>

          <textarea
            value={shareText}
            onChange={(e) => setShareText(e.target.value)}
            placeholder="Add a note to your repost (optional)..."
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary/50 min-h-[72px] text-sm"
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={handleShare} disabled={submittingShare}>
              <Repeat2 className="w-4 h-4 mr-2" />
              {submittingShare ? "Reposting..." : "Repost to feed"}
            </Button>
          </div>
        </div>
      )}

      {showComments && (
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-slate-500">No comments yet. Be the first to comment.</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-3">
                <Avatar name={comment.user.full_name} src={comment.user.profile_photo_url} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900 px-3 py-2">
                    <p className="font-medium text-sm">{comment.user.full_name}</p>
                    {comment.content && (
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    )}
                    {comment.gif_url && (
                      <img
                        src={comment.gif_url}
                        alt="GIF comment"
                        className="mt-2 max-h-48 rounded-lg"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(comment.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}

          <CommentComposer
            value={commentText}
            gifUrl={commentGifUrl}
            submitting={submittingComment}
            onChange={setCommentText}
            onGifChange={setCommentGifUrl}
            onSubmit={handleAddComment}
          />
        </div>
      )}
    </Card>

    <ReportPostModal
      open={showReportModal}
      postAuthor={post.user.full_name}
      onClose={() => setShowReportModal(false)}
      onSubmit={handleReport}
    />
  </>
  );
}
