import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowFatUp, ArrowFatDown } from "@phosphor-icons/react";
import {
  ArrowUp,
  ArrowDown,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Link2,
  Trash2,
  LoaderCircle,
  X,
  AlertTriangle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import { votePost, deletePost } from "../../services/postService";

import CommunityIcon from "../common/CommunityIcon";

// FORMAT POST TIME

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

  const months = Math.floor(days / 30);

  if (months < 12) return `${months}mo ago`;

  return `${Math.floor(months / 12)}y ago`;
};

const PostCard = ({ post, compact = false }) => {
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const menuRef = useRef(null);

  // VOTING STATE

  const [userVote, setUserVote] = useState(0);
  const [voteCount, setVoteCount] = useState(0);
  const [voting, setVoting] = useState(false);

  // MENU AND DELETE STATE

  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const [imageError, setImageError] = useState(false);

  // POST INFORMATION

  const postUrl = `/posts/${post._id}`;

  const communityName =
    post.community?.slug || post.community?.name || "community";

  const isOwner =
    !!user?._id && String(user._id) === String(post.author?._id || post.author);

  const canDelete = isOwner || user?.role === "admin";

  // INITIALIZE VOTES

  useEffect(() => {
    const upvotes = post.upvotes || [];
    const downvotes = post.downvotes || [];

    setVoteCount(upvotes.length - downvotes.length);

    const hasUpvoted = upvotes.some(
      (id) => String(id._id || id) === String(user?._id),
    );

    const hasDownvoted = downvotes.some(
      (id) => String(id._id || id) === String(user?._id),
    );

    setUserVote(hasUpvoted ? 1 : hasDownvoted ? -1 : 0);
  }, [post, user?._id]);

  useEffect(() => {
    setImageError(false);
  }, [post.image]);

  // CLOSE MENU WHEN CLICKING OUTSIDE

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // CLOSE MENU OR MODAL WITH ESCAPE

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowMenu(false);

        if (!deleting) {
          setShowDeleteModal(false);
        }
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [deleting]);

  // HANDLE VOTING

  const handleVote = async (value) => {
    if (voting) return;

    const nextVote = userVote === value ? 0 : value;

    try {
      setVoting(true);

      const data = await votePost(post._id, nextVote);

      setUserVote(data.userVote);
      setVoteCount(data.score);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update vote");
    } finally {
      setVoting(false);
    }
  };

  // SHARE POST

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}${postUrl}`;

      await navigator.clipboard.writeText(url);

      toast.success("Post link copied");
      setShowMenu(false);
    } catch {
      toast.error("Unable to copy post link");
    }
  };

  // DELETE POST

  const handleDelete = async () => {
    if (deleting || !canDelete) return;

    try {
      setDeleting(true);

      await deletePost(post._id);

      toast.success("Post deleted");

      setShowDeleteModal(false);
      setDeleted(true);

      if (
        location.pathname === postUrl ||
        location.pathname === `/post/${post._id}`
      ) {
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete post");
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) return null;

  return (
    <>
      <article
        className={`
          min-w-0 rounded-xl px-3
          transition-colors hover:bg-campus-card
          sm:px-4
          ${compact ? "py-3" : "py-5"}
        `}
      >
        {/* POST HEADER */}

        <div className="mb-3 flex items-center gap-2.5">
          <CommunityIcon community={post.community} size="sm" />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {post.community?._id ? (
                <Link
                  to={`/communities/${post.community._id}`}
                  className="max-w-full truncate text-xs font-semibold hover:text-campus-primary"
                >
                  c/{communityName}
                </Link>
              ) : (
                <span className="text-xs font-semibold">c/{communityName}</span>
              )}

              <span className="text-xs text-campus-muted">·</span>

              <span className="text-xs text-campus-muted">
                {formatTime(post.createdAt)}
              </span>
            </div>

            {!compact && (
              <p className="mt-0.5 truncate text-xs text-campus-muted">
                u/{post.author?.username || "unknown"}
              </p>
            )}
          </div>

          {/* OPTIONS MENU */}

          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              aria-label="Post options"
              aria-expanded={showMenu}
              onClick={() => setShowMenu((prev) => !prev)}
              className="campus-icon-button"
            >
              <MoreHorizontal size={20} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-campus-border bg-campus-card p-1 shadow-lg">
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-campus-surface"
                >
                  <Link2 size={16} />
                  Copy post link
                </button>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowDeleteModal(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-campus-danger hover:bg-campus-surface"
                  >
                    <Trash2 size={16} />
                    Delete post
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* POST TITLE */}

        <Link to={postUrl} className="block">
          <h2
            className={`
              wrap-break-word font-semibold
              leading-snug tracking-tight
              hover:text-campus-primary
              ${compact ? "text-base" : "text-lg"}
            `}
          >
            {post.title}
          </h2>
        </Link>

        {/* POST CONTENT */}

        {!compact && (
          <>
            <p
              className={`
                mt-2 whitespace-pre-wrap wrap-break-word
                text-sm leading-relaxed text-campus-muted
                ${
                  location.pathname === postUrl ||
                  location.pathname === `/post/${post._id}`
                    ? ""
                    : "line-clamp-4"
                }
              `}
            >
              {post.content}
            </p>

            {/* POST IMAGE */}

            {post.image && !imageError && (
              <Link
                to={postUrl}
                className="mt-3 block overflow-hidden rounded-xl border border-campus-border bg-campus-secondary"
              >
                <img
                  src={post.image}
                  alt="Post attachment"
                  loading="lazy"
                  decoding="async"
                  onError={() => setImageError(true)}
                  className="max-h-[480px] w-full object-contain"
                />
              </Link>
            )}
          </>
        )}

        {/* POST ACTIONS */}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {/* VOTE BUTTONS */}

          {/* VOTE BUTTONS */}

          <div
            className={`flex items-center gap-1 rounded-full
    transition-colors duration-200
    ${
      userVote === 1
        ? "bg-green-100 dark:bg-green-950/60"
        : userVote === -1
          ? "bg-red-100 dark:bg-red-950/60"
          : "bg-campus-surface"
    }
  `}
          >
            {/* UPVOTE */}

            <button
              type="button"
              aria-label="Upvote"
              aria-pressed={userVote === 1}
              disabled={voting}
              onClick={() => handleVote(1)}
              className={`flex size-9 items-center justify-center
      rounded-full transition-all duration-200
      active:scale-90
      hover:bg-green-200/60
      dark:hover:bg-green-900/60
      hover:text-green-600
      dark:hover:text-green-400
      ${
        userVote === 1
          ? "text-green-600 dark:text-green-400"
          : "text-campus-muted"
      }
    `}
            >
              <ArrowFatUp
                size={22}
                weight={userVote === 1 ? "fill" : "regular"}
              />
            </button>

            {/* VOTE COUNT */}

            <span
              className={`min-w-5 text-center text-sm
      font-semibold tabular-nums
      transition-colors duration-200
      ${
        userVote === 1
          ? "text-green-600 dark:text-green-400"
          : userVote === -1
            ? "text-red-600 dark:text-red-400"
            : "text-campus-text"
      }
    `}
            >
              {voteCount}
            </span>

            {/* DOWNVOTE */}

            <button
              type="button"
              aria-label="Downvote"
              aria-pressed={userVote === -1}
              disabled={voting}
              onClick={() => handleVote(-1)}
              className={`flex size-9 items-center justify-center
      rounded-full transition-all duration-200
      active:scale-90
      hover:bg-red-200/60
      dark:hover:bg-red-900/60
      hover:text-red-600
      dark:hover:text-red-400
      ${
        userVote === -1 ? "text-red-600 dark:text-red-400" : "text-campus-muted"
      }
    `}
            >
              <ArrowFatDown
                size={22}
                weight={userVote === -1 ? "fill" : "regular"}
              />
            </button>
          </div>

          {/* COMMENTS BUTTON */}

          <Link
            to={postUrl}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-campus-surface px-3 text-xs font-semibold transition-colors hover:bg-campus-border"
          >
            <MessageCircle size={17} />

            {typeof post.commentCount === "number"
              ? post.commentCount
              : "Comments"}
          </Link>

          {/* SHARE BUTTON */}

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-campus-surface px-3 text-xs font-semibold transition-colors hover:bg-campus-border"
          >
            <Share2 size={16} />
            Share
          </button>
        </div>
      </article>

      {/* DELETE CONFIRMATION MODAL */}

      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => {
            if (!deleting) setShowDeleteModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${post._id}`}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-campus-border bg-campus-card p-6 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex size-11 items-center justify-center rounded-full bg-campus-danger/10 text-campus-danger">
                <AlertTriangle size={23} />
              </div>

              <button
                type="button"
                aria-label="Close dialog"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="campus-icon-button"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id={`delete-title-${post._id}`}
              className="text-lg font-semibold"
            >
              Delete this post?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-campus-muted">
              This post and all its comments will be permanently deleted. This
              action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="campus-button-secondary"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-campus-danger px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete post"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PostCard;
