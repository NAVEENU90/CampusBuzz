import { useState } from "react";
import { Send, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";

const CommentSection = ({ comments, onAddComment }) => {
  const [content, setContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Please enter a comment");
      return;
    }

    onAddComment(content.trim());
    setContent("");

    toast.success("Comment added successfully!");
  };

  return (
    <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-6">
      {/* HEADER */}

      <div className="flex items-center gap-2 mb-5">
        <MessageCircle size={22} className="text-campus-primary" />

        <h2 className="text-lg font-bold">Discussion ({comments.length})</h2>
      </div>

      {/* COMMENT FORM */}

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts..."
          aria-label="Write a comment"
          rows={3}
          maxLength={1000}
          className="w-full bg-campus-bg border border-campus-border rounded-xl p-4 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/5 resize-y"
        />

        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-campus-muted">
            {content.length}/1000
          </span>

          <button
            type="submit"
            disabled={!content.trim()}
            className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-3 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={17} />
            Post Comment
          </button>
        </div>
      </form>

      {/* COMMENTS LIST */}

      <div className="mt-6 border-t border-campus-border divide-y divide-campus-border">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-3 py-5">
              {/* AVATAR */}

              <div className="w-10 h-10 shrink-0 rounded-full bg-campus-primary/10 text-campus-primary flex items-center justify-center font-bold text-sm">
                {comment.author.slice(0, 2).toUpperCase()}
              </div>

              {/* COMMENT CONTENT */}

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">@{comment.author}</span>

                  <span className="text-xs text-campus-muted">
                    · {comment.time}
                  </span>
                </div>

                <p className="text-sm leading-relaxed mt-2 whitespace-pre-wrap wrap-break-word">
                  {comment.content}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-10 text-center">
            <MessageCircle size={32} className="mx-auto text-campus-muted" />

            <h3 className="font-semibold mt-3">No comments yet</h3>

            <p className="text-sm text-campus-muted mt-2">
              Be the first to join the discussion.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default CommentSection;
