import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowUp,
  ArrowDown,
  MessageCircle,
  Share2,
  Ellipsis,
  MessagesSquare,
  Link2,
  Trash2,
  X,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { votePost, deletePost } from "../../services/postService";

const PostCard = ({ post }) => {
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  const [userVote, setUserVote] = useState(0);
  const [voteCount, setVoteCount] = useState(0);
  const [voting, setVoting] = useState(false);

  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  // CHECK POST OWNERSHIP

  const isOwner = !!user?._id && String(user._id) === String(post.author?._id);

  const canDelete = isOwner || user?.role === "admin";

  // INITIALIZE VOTING STATE

  useEffect(() => {
    const upvotes = post.upvotes || [];
    const downvotes = post.downvotes || [];

    setVoteCount(upvotes.length - downvotes.length);

    if (upvotes.includes(user?._id)) {
      setUserVote(1);
    } else if (downvotes.includes(user?._id)) {
      setUserVote(-1);
    } else {
      setUserVote(0);
    }
  }, [post, user?._id]);

  // CLOSE MENU WHEN CLICKING OUTSIDE

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // HANDLE VOTING

  const handleVote = async (value) => {
    if (voting) return;

    try {
      setVoting(true);

      const newVote = userVote === value ? 0 : value;

      const data = await votePost(post._id, newVote);

      setUserVote(data.userVote);
      setVoteCount(data.score);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update vote");
    } finally {
      setVoting(false);
    }
  };

  // FORMAT TIMESTAMP

  const formatTime = (date) => {
    const seconds = Math.max(
      0,
      Math.floor((Date.now() - new Date(date).getTime()) / 1000),
    );

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days}d ago`;

    return new Date(date).toLocaleDateString();
  };

  // COPY POST LINK

  const handleShare = async () => {
    try {
      const postUrl = `${window.location.origin}/posts/${post._id}`;

      await navigator.clipboard.writeText(postUrl);

      toast.success("Post link copied!");
    } catch (error) {
      toast.error("Unable to copy post link");
    } finally {
      setShowMenu(false);
    }
  };

  // DELETE POST

  const handleDelete = async () => {
    if (deleting || !canDelete) return;

    try {
      setDeleting(true);

      await deletePost(post._id);

      toast.success("Post deleted successfully");

      setShowDeleteModal(false);
      setShowMenu(false);
      setDeleted(true);

      if (
        location.pathname === `/posts/${post._id}` ||
        location.pathname === `/post/${post._id}`
      ) {
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete post");
    } finally {
      setDeleting(false);
    }
  };

  // REMOVE DELETED POST FROM DISPLAY

  if (deleted) return null;

  return (
    <>
      <article className="bg-campus-card border border-campus-border rounded-2xl p-4 sm:p-5 hover:border-campus-primary/20 transition-colors">
        {/* POST HEADER */}

        <div className="flex items-center gap-3">
          {/* COMMUNITY ICON */}

          <Link
            to={`/communities/${post.community?._id}`}
            className="w-11 h-11 shrink-0 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center"
          >
            {post.community?.icon ? (
              <span className="text-xl">{post.community.icon}</span>
            ) : (
              <MessagesSquare size={22} />
            )}
          </Link>

          {/* COMMUNITY AND AUTHOR */}

          <div className="flex-1 min-w-0">
            <Link
              to={`/communities/${post.community?._id}`}
              className="text-sm font-bold hover:text-campus-primary"
            >
              c/{post.community?.name || "Community"}
            </Link>

            <p className="text-xs text-campus-muted mt-1">
              Posted by @{post.author?.username || "unknown"}
              {" · "}
              {formatTime(post.createdAt)}
            </p>
          </div>

          {/* MORE OPTIONS */}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="More post options"
              aria-expanded={showMenu}
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-lg hover:bg-campus-bg text-campus-muted"
            >
              <Ellipsis size={22} />
            </button>

            {/* DROPDOWN */}

            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-campus-card border border-campus-border rounded-xl shadow-xl z-30 p-1.5">
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm rounded-lg hover:bg-campus-bg text-left"
                >
                  <Link2 size={17} />
                  Copy post link
                </button>

                {canDelete && (
                  <>
                    <div className="border-t border-campus-border my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        setShowDeleteModal(true);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-lg text-left"
                    >
                      <Trash2 size={17} />
                      Delete post
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* POST CONTENT */}

        <div className="mt-5">
          <Link to={`/posts/${post._id}`}>
            <h2 className="text-lg sm:text-xl font-bold leading-snug hover:text-campus-primary transition-colors wrap-break-word">
              {post.title}
            </h2>
          </Link>

          <p className="text-sm text-campus-text/80 leading-relaxed mt-3 whitespace-pre-wrap wrap-break-word">
            {post.content}
          </p>
        </div>

        {/* OPTIONAL POST IMAGE */}

        {post.image && (
          <Link to={`/posts/${post._id}`} className="block mt-4">
            <img
              src={post.image}
              alt={post.title}
              loading="lazy"
              className="w-full max-h-96 object-cover rounded-xl border border-campus-border"
            />
          </Link>
        )}

        {/* POST ACTIONS */}

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-5">
          {/* VOTING */}

          <div className="flex items-center gap-1 bg-campus-bg rounded-full px-1 py-1">
            {/* UPVOTE */}

            <button
              type="button"
              aria-label="Upvote"
              aria-pressed={userVote === 1}
              disabled={voting}
              onClick={() => handleVote(1)}
              className={`p-2 rounded-full transition-colors disabled:opacity-50 ${
                userVote === 1
                  ? "bg-campus-primary/10 text-campus-primary"
                  : "text-campus-muted hover:text-campus-primary hover:bg-campus-primary/5"
              }`}
            >
              <ArrowUp size={19} />
            </button>

            {/* VOTE COUNT */}

            <span
              className={`min-w-6 text-center text-sm font-bold ${
                userVote === 1
                  ? "text-campus-primary"
                  : userVote === -1
                    ? "text-red-400"
                    : "text-campus-text"
              }`}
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
              className={`p-2 rounded-full transition-colors disabled:opacity-50 ${
                userVote === -1
                  ? "bg-red-500/10 text-red-400"
                  : "text-campus-muted hover:text-red-400 hover:bg-red-500/5"
              }`}
            >
              <ArrowDown size={19} />
            </button>
          </div>

          {/* COMMENTS */}

          <Link
            to={`/posts/${post._id}`}
            className="flex items-center gap-2 bg-campus-bg hover:bg-campus-primary/5 hover:text-campus-primary px-4 py-2.5 rounded-full text-sm font-medium transition-colors"
          >
            <MessageCircle size={18} />

            {typeof post.commentCount === "number" && (
              <span>{post.commentCount}</span>
            )}

            <span>Comments</span>
          </Link>

          {/* SHARE */}

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-2 bg-campus-bg hover:bg-campus-primary/5 hover:text-campus-primary px-4 py-2.5 rounded-full text-sm font-medium transition-colors"
          >
            <Share2 size={17} />
            <span>Share</span>
          </button>
        </div>
      </article>

      {/* DELETE CONFIRMATION MODAL */}

      {showDeleteModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${post._id}`}
            className="w-full max-w-md bg-campus-card border border-campus-border rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                <Trash2 size={24} />
              </div>

              <button
                type="button"
                aria-label="Close confirmation"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="text-campus-muted hover:text-campus-text"
              >
                <X size={22} />
              </button>
            </div>

            <h2
              id={`delete-title-${post._id}`}
              className="text-xl font-bold mt-5"
            >
              Delete post?
            </h2>

            <p className="text-sm text-campus-muted leading-relaxed mt-2">
              Are you sure you want to delete this post? All associated comments
              will also be deleted. This action cannot be undone.
            </p>

            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-xl border border-campus-border text-sm font-semibold hover:bg-campus-bg"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Post"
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
