import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Flame,
  Clock,
  Inbox,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import toast from "react-hot-toast";

import PostCard from "../../components/posts/PostCard";
import { getPosts } from "../../services/postService";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState("new");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(false);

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

        if (cancelled) return;

        setPosts(data.posts);
        setTotalPages(data.totalPages);
      } catch (error) {
        if (cancelled) return;

        setPosts([]);
        setError(true);

        toast.error(error.response?.data?.message || "Failed to load posts");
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
  }, [sort, page]);

  // HANDLE SORTING

  const handleSort = (value) => {
    setSort(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Community Feed</h1>

          <p className="text-sm text-campus-muted mt-1">
            Discover what's happening around your campus.
          </p>
        </div>

        <Link
          to="/create-post"
          className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-3 rounded-xl text-sm font-semibold transition"
        >
          <Plus size={18} />
          Create Post
        </Link>
      </div>

      {/* SORTING FILTERS */}

      <div className="flex items-center gap-2 bg-campus-card border border-campus-border rounded-2xl p-3">
        <button
          onClick={() => handleSort("new")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            sort === "new"
              ? "bg-campus-primary/10 text-campus-primary"
              : "text-campus-muted hover:bg-campus-bg"
          }`}
        >
          <Clock size={18} />
          New
        </button>

        <button
          onClick={() => handleSort("top")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            sort === "top"
              ? "bg-campus-primary/10 text-campus-primary"
              : "text-campus-muted hover:bg-campus-bg"
          }`}
        >
          <Flame size={18} />
          Top
        </button>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-9 h-9 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

          <p className="text-sm text-campus-muted mt-4">Loading posts...</p>
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className="bg-campus-card border border-campus-border rounded-2xl p-10 text-center">
          <h3 className="font-bold text-lg">Unable to load posts</h3>

          <p className="text-sm text-campus-muted mt-2">
            Check your connection and try again.
          </p>
        </div>
      ) : posts.length > 0 ? (
        /* POST FEED */

        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      ) : (
        /* EMPTY STATE */

        <div className="bg-campus-card border border-campus-border rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto bg-campus-primary/10 text-campus-primary rounded-2xl flex items-center justify-center">
            <Inbox size={32} />
          </div>

          <h3 className="text-lg font-bold mt-4">No posts yet</h3>

          <p className="text-sm text-campus-muted mt-2">
            Be the first to start a conversation.
          </p>

          <Link
            to="/create-post"
            className="inline-block mt-5 bg-campus-primary hover:bg-campus-hover text-white px-5 py-3 rounded-xl text-sm font-semibold"
          >
            Create First Post
          </Link>
        </div>
      )}

      {/* PAGINATION */}

      {!loading && !error && totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 py-5">
          <button
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="p-3 bg-campus-card border border-campus-border rounded-xl disabled:opacity-40 hover:border-campus-primary"
          >
            <ChevronLeft size={20} />
          </button>

          <span className="text-sm text-campus-muted">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="p-3 bg-campus-card border border-campus-border rounded-xl disabled:opacity-40 hover:border-campus-primary"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
