import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Search,
  Trash2,
  Eye,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  AlertTriangle,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import { getAllPosts, deletePost } from "../../services/adminService";

const ManagePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [communityFilter, setCommunityFilter] = useState("all");

  const [selectedPost, setSelectedPost] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // FETCH ALL POSTS

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getAllPosts();

      setPosts(data);
    } catch (error) {
      setError(true);

      toast.error(error.response?.data?.message || "Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // DELETE POST

  const handleDelete = async () => {
    if (!selectedPost || deleting) return;

    try {
      setDeleting(true);

      const data = await deletePost(selectedPost._id);

      setPosts((prev) => prev.filter((post) => post._id !== selectedPost._id));

      toast.success(data.message);

      setSelectedPost(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete post");
    } finally {
      setDeleting(false);
    }
  };

  // EXTRACT UNIQUE COMMUNITIES

  const communities = [
    ...new Map(
      posts
        .filter((post) => post.community?._id)
        .map((post) => [post.community._id, post.community]),
    ).values(),
  ];

  // SEARCH AND FILTER POSTS

  const filteredPosts = posts.filter((post) => {
    const searchTerm = search.toLowerCase().trim();

    const matchesSearch = [
      post.title,
      post.content,
      post.author?.name,
      post.author?.username,
      post.community?.name,
    ].some((value) => (value || "").toLowerCase().includes(searchTerm));

    const matchesCommunity =
      communityFilter === "all" || post.community?._id === communityFilter;

    return matchesSearch && matchesCommunity;
  });

  // CALCULATE TOTAL VOTES

  const totalUpvotes = posts.reduce(
    (total, post) => total + (post.upvotes?.length || 0),
    0,
  );

  const totalDownvotes = posts.reduce(
    (total, post) => total + (post.downvotes?.length || 0),
    0,
  );

  const stats = [
    {
      title: "Total Posts",
      value: posts.length,
      icon: FileText,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
    {
      title: "Total Upvotes",
      value: totalUpvotes,
      icon: ArrowUp,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Total Downvotes",
      value: totalDownvotes,
      icon: ArrowDown,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Manage Posts</h1>

          <p className="text-sm text-campus-muted mt-1">
            Monitor and moderate CampusBuzz discussions.
          </p>
        </div>

        <button
          onClick={fetchPosts}
          disabled={loading || deleting}
          className="flex items-center gap-2 bg-campus-card border border-campus-border hover:border-campus-primary px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-campus-card border border-campus-border rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-campus-muted">{stat.title}</p>

                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.background} ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="text-3xl font-bold mt-3">
                {loading || error ? "—" : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* POSTS SECTION */}

      <section className="bg-campus-card border border-campus-border rounded-2xl overflow-hidden">
        {/* SEARCH AND FILTER */}

        <div className="p-5 border-b border-campus-border flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
            />

            <input
              type="text"
              placeholder="Search posts..."
              aria-label="Search posts"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-campus-bg border border-campus-border rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:border-campus-primary"
            />
          </div>

          <select
            value={communityFilter}
            aria-label="Filter by community"
            onChange={(e) => setCommunityFilter(e.target.value)}
            className="bg-campus-bg border border-campus-border rounded-xl px-4 py-3 text-sm outline-none focus:border-campus-primary"
          >
            <option value="all">All Communities</option>

            {communities.map((community) => (
              <option key={community._id} value={community._id}>
                {community.name}
              </option>
            ))}
          </select>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="flex flex-col items-center py-16">
            <div className="w-8 h-8 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

            <p className="text-sm text-campus-muted mt-4">Loading posts...</p>
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div className="text-center py-16">
            <p className="font-semibold">Unable to load posts</p>

            <button
              onClick={fetchPosts}
              className="text-campus-primary text-sm mt-3"
            >
              Try Again
            </button>
          </div>
        ) : filteredPosts.length === 0 ? (
          /* EMPTY STATE */

          <div className="flex flex-col items-center py-16">
            <FileText size={42} className="text-campus-muted mb-4" />

            <h3 className="font-semibold">No posts found</h3>

            <p className="text-sm text-campus-muted mt-1">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          /* POSTS TABLE */

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-campus-bg text-campus-muted text-xs uppercase">
                <tr>
                  <th className="px-5 py-4">Post</th>
                  <th className="px-5 py-4">Author</th>
                  <th className="px-5 py-4">Community</th>
                  <th className="px-5 py-4">Votes</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-campus-border">
                {filteredPosts.map((post) => {
                  const upvotes = post.upvotes?.length || 0;

                  const downvotes = post.downvotes?.length || 0;

                  const score = upvotes - downvotes;

                  return (
                    <tr
                      key={post._id}
                      className="hover:bg-campus-bg/50 transition-colors"
                    >
                      {/* POST TITLE */}

                      <td className="px-5 py-4">
                        <div className="max-w-[240px]">
                          <p className="text-sm font-semibold truncate">
                            {post.title}
                          </p>

                          <p className="text-xs text-campus-muted truncate mt-1">
                            {post.content}
                          </p>
                        </div>
                      </td>

                      {/* AUTHOR */}

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium">
                          {post.author?.name || "Unknown"}
                        </p>

                        <p className="text-xs text-campus-muted mt-1">
                          {post.author?.username
                            ? `@${post.author.username}`
                            : "—"}
                        </p>
                      </td>

                      {/* COMMUNITY */}

                      <td className="px-5 py-4">
                        <span className="inline-block bg-campus-primary/10 text-campus-primary px-3 py-1.5 rounded-lg text-xs font-semibold">
                          {post.community?.name || "Unknown"}
                        </span>
                      </td>

                      {/* VOTE SCORE */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <ArrowUp size={16} className="text-green-400" />

                          <span className="text-sm font-semibold">{score}</span>

                          <ArrowDown size={16} className="text-red-400" />
                        </div>
                      </td>

                      {/* CREATED DATE */}

                      <td className="px-5 py-4 text-sm text-campus-muted whitespace-nowrap">
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/posts/${post._id}`}
                            title="View post"
                            aria-label="View post"
                            className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            onClick={() => setSelectedPost(post)}
                            title="Delete post"
                            aria-label="Delete post"
                            className="p-2.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}

        {!loading && !error && (
          <div className="px-5 py-4 border-t border-campus-border text-sm text-campus-muted">
            Showing {filteredPosts.length} of {posts.length} posts
          </div>
        )}
      </section>

      {/* DELETE CONFIRMATION MODAL */}

      {selectedPost && (
        <div className="fixed inset-0 z-100 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="w-full max-w-md bg-campus-card border border-campus-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
                <AlertTriangle size={25} />
              </div>

              <button
                onClick={() => setSelectedPost(null)}
                disabled={deleting}
                aria-label="Close confirmation"
                className="text-campus-muted hover:text-campus-text"
              >
                <X size={22} />
              </button>
            </div>

            <h2 id="delete-title" className="text-xl font-bold mt-5">
              Delete Post?
            </h2>

            <p className="text-sm text-campus-muted leading-relaxed mt-3">
              Are you sure you want to delete{" "}
              <span className="text-campus-text font-semibold">
                "{selectedPost.title}"
              </span>
              ? This will permanently remove the post and its associated
              comments. This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedPost(null)}
                disabled={deleting}
                className="px-4 py-2.5 border border-campus-border rounded-xl text-sm font-medium disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                <Trash2 size={16} />

                {deleting ? "Deleting..." : "Delete Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePosts;
