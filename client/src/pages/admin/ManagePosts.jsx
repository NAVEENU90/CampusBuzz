import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import NumberFlow from "@number-flow/react";
import toast from "react-hot-toast";

import {
  FileText,
  ArrowUp,
  ArrowDown,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  X,
  AlertTriangle,
  LoaderCircle,
  MessageSquare,
} from "lucide-react";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";

import { getAllPosts, deletePost } from "../../services/adminService";

import { Card } from "../../components/ui/card";
import CommunityIcon from "../../components/common/CommunityIcon";

import { Skeleton, TableSkeleton } from "../../components/common/Skeleton";

const PAGE_SIZE = 8;

const getUpvotes = (post) => post.upvotes?.length || 0;

const getDownvotes = (post) => post.downvotes?.length || 0;

const getScore = (post) => getUpvotes(post) - getDownvotes(post);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ManagePosts = () => {
  const reduceMotion = useReducedMotion();

  // STATE

  const [posts, setPosts] = useState([]);

  const [search, setSearch] = useState("");
  const [communityFilter, setCommunityFilter] = useState("all");

  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedPost, setSelectedPost] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // FETCH POSTS

  useEffect(() => {
    let cancelled = false;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllPosts();

        if (!cancelled) {
          setPosts(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.response?.data?.message || "Unable to load posts.");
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
  }, [refreshKey]);

  // CLOSE MODAL ON ESCAPE

  useEffect(() => {
    if (!selectedPost) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !deleting) {
        setSelectedPost(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPost, deleting]);

  // PREVENT BACKGROUND SCROLLING

  useEffect(() => {
    if (!selectedPost) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedPost]);

  // STATISTICS

  const totalUpvotes = posts.reduce((sum, post) => sum + getUpvotes(post), 0);

  const totalDownvotes = posts.reduce(
    (sum, post) => sum + getDownvotes(post),
    0,
  );

  const stats = [
    {
      title: "Total posts",
      value: posts.length,
      icon: FileText,
      color: "var(--chart-3)",
    },
    {
      title: "Total upvotes",
      value: totalUpvotes,
      icon: ArrowUp,
      color: "var(--chart-4)",
    },
    {
      title: "Total downvotes",
      value: totalDownvotes,
      icon: ArrowDown,
      color: "var(--chart-5)",
    },
  ];

  // UNIQUE COMMUNITIES

  const communities = Array.from(
    new Map(
      posts
        .filter((post) => post.community?._id)
        .map((post) => [post.community._id, post.community]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // SEARCH, FILTER AND SORT

  const query = search.trim().toLowerCase();

  const filteredPosts = posts
    .filter((post) => {
      const matchesSearch = [
        post.title,
        post.content,
        post.author?.name,
        post.author?.username,
        post.community?.name,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const matchesCommunity =
        communityFilter === "all" ||
        String(post.community?._id) === communityFilter;

      return matchesSearch && matchesCommunity;
    })
    .sort((a, b) => {
      if (sort === "top") {
        return getScore(b) - getScore(a);
      }

      if (sort === "lowest") {
        return getScore(a) - getScore(b);
      }

      if (sort === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  // PAGINATION

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const visiblePosts = filteredPosts.slice(startIndex, startIndex + PAGE_SIZE);

  const resetFilters = () => {
    setSearch("");
    setCommunityFilter("all");
    setSort("newest");
    setPage(1);
  };

  // DELETE POST

  const handleDelete = async () => {
    if (!selectedPost || deleting) return;

    try {
      setDeleting(true);

      const data = await deletePost(selectedPost._id);

      setPosts((previous) =>
        previous.filter((post) => post._id !== selectedPost._id),
      );

      toast.success(data?.message || "Post deleted successfully.");

      setSelectedPost(null);

      window.dispatchEvent(new Event("posts:updated"));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete post.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* PAGE HEADER */}

      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <p className="mb-1 text-xs text-campus-muted">Content moderation</p>

          <h1 className="text-2xl font-semibold tracking-tight">Posts</h1>

          <p className="mt-1 text-sm text-campus-muted">
            Monitor and moderate campus discussions.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || deleting}
          onClick={() => setRefreshKey((previous) => previous + 1)}
          className="campus-button-secondary
            flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin motion-reduce:animate-none" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTIC CARDS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.3,
                delay: reduceMotion ? 0 : index * 0.07,
              }}
            >
              <Card className="space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-campus-muted">
                    {item.title}
                  </p>

                  <div
                    className="flex size-9 items-center
                      justify-center rounded-lg"
                    style={{
                      color: item.color,
                      backgroundColor: `color-mix(
                        in srgb,
                        ${item.color} 12%,
                        transparent
                      )`,
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                </div>

                {loading ? (
                  <Skeleton className="h-8 w-20" />
                ) : error ? (
                  <span className="text-2xl text-campus-muted">—</span>
                ) : (
                  <div className="text-2xl font-semibold tabular-nums">
                    <NumberFlow value={item.value} animated={!reduceMotion} />
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* POST DIRECTORY */}

      <Card className="overflow-hidden">
        <div className="border-b border-campus-border p-4">
          <h2 className="text-sm font-semibold">Post directory</h2>

          <p className="mt-1 text-xs text-campus-muted">
            Review published content across all communities.
          </p>
        </div>

        {/* SEARCH AND FILTERS */}

        <div
          className="flex flex-wrap items-center
          gap-3 border-b border-campus-border p-4"
        >
          <div className="relative min-w-[180px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2
                -translate-y-1/2 text-campus-muted"
            />

            <input
              type="text"
              value={search}
              aria-label="Search posts"
              placeholder="Search posts or authors..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="campus-input w-full pl-10 pr-9 text-sm"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="absolute right-3 top-1/2
                  -translate-y-1/2 text-campus-muted"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <Select
            value={communityFilter}
            onValueChange={(value) => {
              setCommunityFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Filter by community"
              className="w-full sm:w-[200px]"
            >
              <SelectValue placeholder="All communities" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All communities</SelectItem>

              {communities.map((community) => (
                <SelectItem
                  key={community._id}
                  value={community._id}
                  textValue={community.name}
                >
                  <div className="flex items-center gap-2">
                    <CommunityIcon community={community} size="xs" />

                    <span>{community.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          >
            <SelectTrigger
              aria-label="Sort posts"
              className="w-full sm:w-[170px]"
            >
              <SelectValue placeholder="Sort posts" />
            </SelectTrigger>

            <SelectContent align="end">
              <SelectItem value="newest">Newest first</SelectItem>

              <SelectItem value="oldest">Oldest first</SelectItem>

              <SelectItem value="top">Highest score</SelectItem>

              <SelectItem value="lowest">Lowest score</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={8} />
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div
            className="flex min-h-64 flex-col
            items-center justify-center gap-3 p-6 text-center"
          >
            <AlertTriangle size={30} className="text-campus-danger" />

            <p className="text-sm text-campus-muted">{error}</p>

            <button
              type="button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
              className="campus-button-secondary"
            >
              Try again
            </button>
          </div>
        ) : visiblePosts.length > 0 ? (
          /* POSTS TABLE */

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead
                className="border-b border-campus-border
                bg-campus-secondary/40"
              >
                <tr className="text-xs text-campus-muted">
                  <th className="px-4 py-3 font-medium">Post</th>
                  <th className="px-4 py-3 font-medium">Community</th>
                  <th className="px-4 py-3 font-medium">Votes</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-campus-border">
                {visiblePosts.map((post, index) => {
                  const score = getScore(post);

                  return (
                    <motion.tr
                      key={post._id}
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                        delay: reduceMotion ? 0 : index * 0.035,
                      }}
                      className="transition-colors
                        hover:bg-campus-surface/40"
                    >
                      {/* POST DETAILS */}

                      <td className="px-4 py-3.5">
                        <div className="max-w-[300px]">
                          <Link
                            to={`/posts/${post._id}`}
                            className="line-clamp-2 text-sm
                              font-medium hover:text-campus-primary"
                          >
                            {post.title}
                          </Link>

                          <p className="mt-1 truncate text-xs text-campus-muted">
                            {post.author?.name || "Unknown author"}
                          </p>
                        </div>
                      </td>

                      {/* COMMUNITY */}

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <CommunityIcon community={post.community} size="sm" />

                          <span className="max-w-36 truncate text-xs font-medium">
                            {post.community?.name || "Unknown community"}
                          </span>
                        </div>
                      </td>

                      {/* VOTES */}

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex items-center gap-1
                              text-xs font-medium text-campus-success"
                            title="Upvotes"
                          >
                            <ArrowUp size={14} />
                            {getUpvotes(post)}
                          </span>

                          <span
                            className="flex items-center gap-1
                              text-xs font-medium text-campus-danger"
                            title="Downvotes"
                          >
                            <ArrowDown size={14} />
                            {getDownvotes(post)}
                          </span>
                        </div>
                      </td>

                      {/* NET SCORE */}

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-md
                            px-2 py-1 text-xs font-semibold
                            tabular-nums
                            ${
                              score > 0
                                ? "bg-campus-success/10 text-campus-success"
                                : score < 0
                                  ? "bg-campus-danger/10 text-campus-danger"
                                  : "bg-campus-surface text-campus-muted"
                            }`}
                        >
                          {score > 0 ? `+${score}` : score}
                        </span>
                      </td>

                      {/* DATE */}

                      <td
                        className="whitespace-nowrap px-4 py-3.5
                        text-xs text-campus-muted"
                      >
                        {formatDate(post.createdAt)}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/posts/${post._id}`}
                            title="View post"
                            aria-label={`View ${post.title}`}
                            className="campus-icon-button"
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            type="button"
                            title="Delete post"
                            aria-label={`Delete ${post.title}`}
                            disabled={deleting}
                            onClick={() => setSelectedPost(post)}
                            className="flex size-9 items-center
                              justify-center rounded-lg
                              text-campus-danger transition-colors
                              hover:bg-campus-danger/10
                              disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE */

          <div
            className="flex min-h-64 flex-col
            items-center justify-center p-6 text-center"
          >
            <div
              className="mb-3 flex size-12 items-center
              justify-center rounded-full bg-campus-surface"
            >
              <MessageSquare size={24} className="text-campus-muted" />
            </div>

            <p className="text-sm font-semibold">No posts found</p>

            <p className="mt-1 text-xs text-campus-muted">
              {posts.length === 0
                ? "Published posts will appear here."
                : "Try changing your search or filters."}
            </p>

            {posts.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="campus-button-secondary mt-4"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* PAGINATION */}

        {!loading && !error && (
          <div
            className="flex flex-wrap items-center
            justify-between gap-3 border-t
            border-campus-border p-4"
          >
            <p className="text-xs text-campus-muted">
              Showing {filteredPosts.length === 0 ? 0 : startIndex + 1}
              {"–"}
              {Math.min(startIndex + PAGE_SIZE, filteredPosts.length)}
              {" of "}
              {filteredPosts.length} posts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="campus-icon-button disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-2 text-xs text-campus-muted">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="campus-icon-button disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* DELETE CONFIRMATION MODAL */}

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: reduceMotion ? 1 : 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-[100] flex
              items-center justify-center p-4"
          >
            <div
              onClick={() => {
                if (!deleting) setSelectedPost(null);
              }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-post-title"
              initial={reduceMotion ? false : { scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { scale: 0.96, y: 10 }}
              className="relative w-full max-w-md
                rounded-xl border border-campus-border
                bg-campus-card p-5 shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex size-12 items-center
                  justify-center rounded-xl
                  bg-campus-danger/10 text-campus-danger"
                >
                  <Trash2 size={24} />
                </div>

                <button
                  type="button"
                  aria-label="Close dialog"
                  disabled={deleting}
                  onClick={() => setSelectedPost(null)}
                  className="campus-icon-button"
                >
                  <X size={20} />
                </button>
              </div>

              <h2 id="delete-post-title" className="mt-4 text-lg font-semibold">
                Delete post?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-campus-muted">
                This post and its associated comments will be permanently
                deleted. This action cannot be undone.
              </p>

              {/* POST PREVIEW */}

              <div
                className="mt-4 rounded-lg border
                border-campus-border bg-campus-secondary/40 p-3"
              >
                <div className="mb-2 flex items-center gap-2">
                  <CommunityIcon community={selectedPost.community} size="sm" />

                  <span className="text-xs text-campus-muted">
                    {selectedPost.community?.name || "Unknown community"}
                  </span>
                </div>

                <p className="line-clamp-2 text-sm font-medium">
                  {selectedPost.title}
                </p>

                <p className="mt-1 text-xs text-campus-muted">
                  By {selectedPost.author?.name || "Unknown author"}
                </p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  autoFocus
                  disabled={deleting}
                  onClick={() => setSelectedPost(null)}
                  className="campus-button-secondary"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="flex items-center gap-2 rounded-lg
                    bg-red-700 px-4 py-2.5 text-sm font-semibold
                    text-white hover:bg-red-800 disabled:opacity-50"
                >
                  {deleting ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin motion-reduce:animate-none"
                    />
                  ) : (
                    <Trash2 size={16} />
                  )}

                  {deleting ? "Deleting..." : "Delete post"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManagePosts;
