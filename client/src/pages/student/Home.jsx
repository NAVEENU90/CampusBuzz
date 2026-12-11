import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  Clock3,
  TrendingUp,
  LayoutList,
  AlignJustify,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MessageSquare,
} from "lucide-react";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";

import PostCard from "../../components/posts/PostCard";

import { PostSkeleton, Skeleton } from "../../components/common/Skeleton";

import { getPosts } from "../../services/postService";

const Home = () => {
  // STATE

  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  // VIEW PREFERENCE

  const [view, setView] = useState(() => {
    return localStorage.getItem("campusbuzz-feed-view") === "compact"
      ? "compact"
      : "card";
  });

  useEffect(() => {
    localStorage.setItem("campusbuzz-feed-view", view);
  }, [view]);

  // FETCH POSTS

  useEffect(() => {
    let cancelled = false;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getPosts({
          sort,
          page,
        });

        if (!cancelled) {
          setPosts(data.posts || []);
          setTotalPages(data.totalPages || 1);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPosts();

    return () => {
      cancelled = true;
    };
  }, [sort, page, retry]);

  // CHANGE SORT

  const handleSort = (value) => {
    setSort(value);
    setPage(1);
  };

  // CHANGE PAGE

  const handlePage = (value) => {
    if (value < 1 || value > totalPages) return;

    setPage(value);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return (
    <div className="w-full min-w-0 animate-fade-in">
      {/* PAGE HEADER */}

      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Home</h1>

          <p className="mt-1 text-sm text-campus-muted">
            Discover what's happening on campus.
          </p>
        </div>

        <Link
          to="/create-post"
          className="inline-flex shrink-0 items-center
            gap-2 rounded-full bg-campus-primary
            px-4 py-2.5 text-sm font-semibold
            text-campus-on-primary transition-colors
            hover:bg-campus-hover"
        >
          <Plus size={18} />

          <span className="hidden sm:inline">Create post</span>

          <span className="sm:hidden">Post</span>
        </Link>
      </div>

      {/* FEED TOOLBAR */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-3 border-b
        border-campus-border pb-3"
      >
        {/* CUSTOM SORT DROPDOWN */}

        <Select value={sort} onValueChange={handleSort}>
          <SelectTrigger
            aria-label="Sort posts"
            className="w-[145px] rounded-full"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent align="start">
            <SelectItem value="new" textValue="Latest">
              <div className="flex items-center gap-2">
                <Clock3 size={16} />
                <span>Latest</span>
              </div>
            </SelectItem>

            <SelectItem value="top" textValue="Top">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} />
                <span>Top</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* VIEW OPTIONS */}

        <div
          role="group"
          aria-label="Feed layout"
          className="flex items-center gap-1
            rounded-lg border border-campus-border p-1"
        >
          <button
            type="button"
            title="Card view"
            aria-label="Card view"
            aria-pressed={view === "card"}
            onClick={() => setView("card")}
            className={`rounded-md p-2 transition-colors ${
              view === "card"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <LayoutList size={17} />
          </button>

          <button
            type="button"
            title="Compact view"
            aria-label="Compact view"
            aria-pressed={view === "compact"}
            onClick={() => setView("compact")}
            className={`rounded-md p-2 transition-colors ${
              view === "compact"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <AlignJustify size={17} />
          </button>
        </div>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div role="status" aria-label="Loading posts">
          {Array.from({ length: 5 }).map((_, index) =>
            view === "compact" ? (
              <div
                key={index}
                className="space-y-3 border-b
                  border-campus-border px-4 py-4"
              >
                <div className="flex items-center gap-2">
                  <Skeleton className="size-7 rounded-full" />
                  <Skeleton className="h-3 w-32" />
                </div>

                <Skeleton className="h-4 w-4/5" />

                <div className="flex gap-2">
                  <Skeleton className="h-7 w-20 rounded-full" />
                  <Skeleton className="h-7 w-16 rounded-full" />
                </div>
              </div>
            ) : (
              <PostSkeleton key={index} />
            ),
          )}
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className="flex flex-col items-center py-16 text-center">
          <h2 className="font-semibold">Unable to load posts</h2>

          <p className="mt-2 text-sm text-campus-muted">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => setRetry((prev) => prev + 1)}
            className="campus-button-secondary mt-4"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        /* EMPTY STATE */

        <div className="flex flex-col items-center py-16 text-center">
          <div
            className="mb-4 flex size-14 items-center
            justify-center rounded-full bg-campus-surface"
          >
            <MessageSquare
              size={26}
              strokeWidth={1.6}
              className="text-campus-muted"
            />
          </div>

          <h2 className="font-semibold">No discussions yet</h2>

          <p className="mt-1 text-sm text-campus-muted">
            Start a conversation with your campus community.
          </p>

          <Link to="/create-post" className="campus-button-primary mt-4">
            <Plus size={17} />
            Create post
          </Link>
        </div>
      ) : (
        /* POST FEED */

        <div className="divide-y divide-campus-border">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} compact={view === "compact"} />
          ))}
        </div>
      )}

      {/* PAGINATION */}

      {!loading && !error && totalPages > 1 && (
        <div
          className="flex items-center justify-between
          gap-3 border-t border-campus-border py-5"
        >
          <button
            type="button"
            disabled={page === 1}
            onClick={() => handlePage(page - 1)}
            className="campus-button-secondary disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-xs text-campus-muted sm:text-sm">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => handlePage(page + 1)}
            className="campus-button-secondary disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
