import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  MessageCircle,
  Send,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
  getPostById,
  getComments,
  createComment,
} from "../../services/postService";

import PostCard from "../../components/posts/PostCard";

import {
  Skeleton,
  PostSkeleton,
  CommentSkeleton,
} from "../../components/common/Skeleton";

// USER INITIALS

const getInitials = (name = "User") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
};

// FORMAT COMMENT TIME

const formatTime = (date) => {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date)) / 1000));

  if (!Number.isFinite(seconds)) return "";

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  if (days < 30) return `${days}d ago`;

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// REUSABLE AVATAR

const Avatar = ({ user }) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [user?.avatar]);

  return (
    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-campus-secondary text-xs font-semibold text-campus-primary">
      {user?.avatar && !imageError ? (
        <img
          src={user.avatar}
          alt=""
          loading="lazy"
          onError={() => setImageError(true)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(user?.name || user?.username || "User")
      )}
    </div>
  );
};

const PostDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  // POST STATE

  const [post, setPost] = useState(null);
  const [postLoading, setPostLoading] = useState(true);
  const [postError, setPostError] = useState(false);

  // COMMENT STATE

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);

  const [commentsError, setCommentsError] = useState(false);

  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // RETRY STATE

  const [postRetry, setPostRetry] = useState(0);
  const [commentsRetry, setCommentsRetry] = useState(0);

  // RESET COMMENT INPUT

  useEffect(() => {
    setContent("");
  }, [id]);

  // FETCH POST

  useEffect(() => {
    let cancelled = false;

    const fetchPost = async () => {
      try {
        setPostLoading(true);
        setPostError(false);
        setPost(null);

        const data = await getPostById(id);

        if (!cancelled) {
          setPost(data);
        }
      } catch {
        if (!cancelled) {
          setPostError(true);
        }
      } finally {
        if (!cancelled) {
          setPostLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      cancelled = true;
    };
  }, [id, postRetry]);

  // FETCH COMMENTS

  useEffect(() => {
    let cancelled = false;

    const fetchComments = async () => {
      try {
        setCommentsLoading(true);
        setCommentsError(false);
        setComments([]);

        const data = await getComments(id);

        if (!cancelled) {
          setComments(data || []);
        }
      } catch {
        if (!cancelled) {
          setCommentsError(true);
        }
      } finally {
        if (!cancelled) {
          setCommentsLoading(false);
        }
      }
    };

    fetchComments();

    return () => {
      cancelled = true;
    };
  }, [id, commentsRetry]);

  // SUBMIT COMMENT

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || submitting) return;

    try {
      setSubmitting(true);

      const data = await createComment(id, trimmedContent);

      setComments((prev) => [data.comment, ...prev]);

      setContent("");

      toast.success("Comment added");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  // POST LOADING STATE

  if (postLoading) {
    return (
      <div
        role="status"
        aria-label="Loading discussion"
        className="w-full min-w-0"
      >
        <Skeleton className="mb-5 h-4 w-28" />

        <PostSkeleton />

        <div className="mt-5 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-28 w-full rounded-xl" />

          {Array.from({ length: 4 }).map((_, index) => (
            <CommentSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // POST ERROR STATE

  if (postError || !post) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <MessageCircle
          size={40}
          strokeWidth={1.5}
          className="mb-4 text-campus-muted"
        />

        <h2 className="text-lg font-semibold">Unable to load discussion</h2>

        <p className="mt-2 text-sm text-campus-muted">
          This post may have been removed or is unavailable.
        </p>

        <button
          type="button"
          onClick={() => {
            setPostRetry((prev) => prev + 1);
            setCommentsRetry((prev) => prev + 1);
          }}
          className="campus-button-secondary mt-5"
        >
          <RefreshCw size={16} />
          Try again
        </button>

        <Link to="/" className="mt-4 text-sm text-campus-primary">
          Back to feed
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 animate-fade-in">
      {/* BACK LINK */}

      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-campus-muted hover:text-campus-text"
      >
        <ArrowLeft size={17} />
        Back to feed
      </Link>

      {/* POST */}

      <div className="border-b border-campus-border pb-3">
        <PostCard
          key={post._id}
          post={{
            ...post,
            commentCount:
              commentsLoading || commentsError ? undefined : comments.length,
          }}
        />
      </div>

      {/* DISCUSSION SECTION */}

      <section className="mt-5 px-2 sm:px-4">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Discussion
          {!commentsLoading && !commentsError && (
            <span className="ml-2 text-sm font-normal text-campus-muted">
              ({comments.length})
            </span>
          )}
        </h2>

        {/* COMMENT COMPOSER */}

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-campus-border bg-campus-card p-3 sm:p-4"
        >
          <div className="flex items-start gap-3">
            <Avatar user={user} />

            <div className="min-w-0 flex-1">
              <p className="mb-2 text-xs font-medium text-campus-muted">
                Commenting as u/{user?.username || "student"}
              </p>

              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Join the conversation..."
                aria-label="Write a comment"
                rows={3}
                disabled={submitting}
                className="w-full resize-y rounded-lg bg-campus-bg p-3 text-sm leading-relaxed text-campus-text outline-none placeholder:text-campus-muted focus:ring-1 focus:ring-campus-primary"
              />
            </div>
          </div>

          {/* COMMENT ACTIONS */}

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-campus-muted">
              {content.length} characters
            </span>

            <button
              type="submit"
              disabled={
                !content.trim() ||
                submitting ||
                commentsLoading ||
                commentsError
              }
              className="inline-flex items-center justify-center gap-2 rounded-full bg-campus-primary px-4 py-2.5 text-xs font-semibold text-campus-on-primary transition-colors hover:bg-campus-hover disabled:opacity-40"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={15} className="animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send size={15} />
                  Comment
                </>
              )}
            </button>
          </div>
        </form>

        {/* COMMENT HEADER */}

        <div className="mt-6 flex items-center justify-between gap-3 border-b border-campus-border pb-3">
          <h3 className="text-sm font-semibold">All comments</h3>

          <span className="text-xs text-campus-muted">Newest first</span>
        </div>

        {/* COMMENT LOADING STATE */}

        {commentsLoading ? (
          <div role="status" aria-label="Loading comments">
            {Array.from({ length: 4 }).map((_, index) => (
              <CommentSkeleton key={index} />
            ))}
          </div>
        ) : commentsError ? (
          /* COMMENT ERROR STATE */

          <div className="py-10 text-center">
            <p className="text-sm text-campus-muted">
              Unable to load comments.
            </p>

            <button
              type="button"
              onClick={() => setCommentsRetry((prev) => prev + 1)}
              className="campus-button-secondary mt-3"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : comments.length === 0 ? (
          /* EMPTY STATE */

          <div className="flex flex-col items-center py-12 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-campus-surface">
              <MessageCircle
                size={24}
                strokeWidth={1.6}
                className="text-campus-muted"
              />
            </div>

            <h3 className="text-sm font-semibold">No comments yet</h3>

            <p className="mt-1 text-sm text-campus-muted">
              Be the first to join the conversation.
            </p>
          </div>
        ) : (
          /* COMMENTS LIST */

          <div className="divide-y divide-campus-border">
            {comments.map((comment) => (
              <article
                key={comment._id}
                className="flex items-start gap-3 py-4"
              >
                <Avatar user={comment.author} />

                <div className="min-w-0 flex-1">
                  {/* AUTHOR INFORMATION */}

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-campus-text">
                      {comment.author?.name ||
                        comment.author?.username ||
                        "Unknown user"}
                    </span>

                    {String(comment.author?._id) ===
                      String(post.author?._id) && (
                      <span className="rounded bg-campus-secondary px-1.5 py-0.5 text-[10px] font-semibold text-campus-primary">
                        OP
                      </span>
                    )}

                    <span className="text-xs text-campus-muted">
                      · {formatTime(comment.createdAt)}
                    </span>
                  </div>

                  {comment.author?.username && (
                    <p className="mt-0.5 text-xs text-campus-muted">
                      u/{comment.author.username}
                    </p>
                  )}

                  {/* COMMENT CONTENT */}

                  <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-campus-text">
                    {comment.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default PostDetails;
