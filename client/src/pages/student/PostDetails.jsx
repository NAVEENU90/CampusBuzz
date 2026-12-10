import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MessageCircle, Send, UserRound, Inbox } from "lucide-react";

import toast from "react-hot-toast";

import PostCard from "../../components/posts/PostCard";

import {
  getPostById,
  getComments,
  createComment,
} from "../../services/postService";

const PostDetails = () => {
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [commentsError, setCommentsError] = useState(false);

  // FETCH POST AND COMMENTS

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setPost(null);
        setComments([]);
        setContent("");
        setCommentsError(false);

        const postData = await getPostById(id);

        if (cancelled) return;

        setPost(postData);

        try {
          const commentsData = await getComments(id);

          if (cancelled) return;

          setComments(commentsData);
        } catch (error) {
          if (cancelled) return;

          setCommentsError(true);
          toast.error("Failed to load comments");
        }
      } catch (error) {
        if (cancelled) return;

        toast.error(error.response?.data?.message || "Failed to load post");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ADD COMMENT

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!content.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    try {
      setSubmitting(true);

      const data = await createComment(id, content.trim());

      setComments((prev) => [data.comment, ...prev]);

      setContent("");

      toast.success("Comment added successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  // FORMAT DATE

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-9 h-9 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

        <p className="text-sm text-campus-muted mt-4">Loading post...</p>
      </div>
    );
  }

  // POST NOT FOUND

  if (!post) {
    return (
      <div className="bg-campus-card border border-campus-border rounded-2xl p-12 text-center">
        <Inbox size={44} className="mx-auto text-campus-primary" />

        <h2 className="text-xl font-bold mt-4">Post not available</h2>

        <Link
          to="/"
          className="inline-block mt-5 text-campus-primary font-semibold"
        >
          Back to Feed
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* BACK BUTTON */}

      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-campus-muted hover:text-campus-primary"
      >
        <ArrowLeft size={18} />
        Back to Feed
      </Link>

      {/* POST */}

      <PostCard key={post._id} post={post} />

      {/* COMMENT SECTION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-6">
        {/* SECTION HEADER */}

        <div className="flex items-center gap-3 mb-6">
          <MessageCircle size={22} className="text-campus-primary" />

          <h2 className="text-lg font-bold">Comments</h2>

          {!commentsError && (
            <span className="bg-campus-primary/10 text-campus-primary px-2.5 py-1 rounded-full text-xs font-semibold">
              {comments.length}
            </span>
          )}
        </div>

        {/* ADD COMMENT FORM */}

        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            rows={4}
            disabled={submitting}
            className="w-full bg-campus-bg border border-campus-border rounded-xl p-4 text-sm outline-none focus:border-campus-primary resize-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              <Send size={16} />

              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>

        {/* COMMENTS LIST */}

        <div className="mt-6 border-t border-campus-border pt-6 space-y-5">
          {commentsError && (
            <p className="text-sm text-campus-muted">
              Some comments could not be loaded.
            </p>
          )}

          {comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment._id} className="flex items-start gap-3">
                {/* AUTHOR AVATAR */}

                {comment.author?.avatar ? (
                  <img
                    src={comment.author.avatar}
                    alt={comment.author?.name || "User"}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 shrink-0 rounded-full bg-campus-primary/10 text-campus-primary flex items-center justify-center">
                    <UserRound size={20} />
                  </div>
                )}

                {/* COMMENT BODY */}

                <div className="flex-1 min-w-0 bg-campus-bg border border-campus-border rounded-xl p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">
                      {comment.author?.name || "Unknown User"}
                    </h3>

                    <span className="text-xs text-campus-muted">
                      @{comment.author?.username || "unknown"}
                    </span>
                  </div>

                  <p className="text-xs text-campus-muted mt-1">
                    {formatDate(comment.createdAt)}
                  </p>

                  <p className="text-sm text-campus-text/90 leading-relaxed mt-3 whitespace-pre-wrap wrap-break-word">
                    {comment.content}
                  </p>
                </div>
              </div>
            ))
          ) : !commentsError ? (
            /* EMPTY STATE */

            <div className="text-center py-10">
              <MessageCircle size={36} className="mx-auto text-campus-muted" />

              <h3 className="font-semibold mt-4">No comments yet</h3>

              <p className="text-sm text-campus-muted mt-2">
                Be the first to share your thoughts.
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default PostDetails;
