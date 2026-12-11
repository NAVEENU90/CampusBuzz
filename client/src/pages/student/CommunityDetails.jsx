import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Plus,
  Check,
  Clock3,
  TrendingUp,
  LoaderCircle,
  RefreshCw,
  MessageSquare,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
  getCommunityById,
  toggleMembership,
} from "../../services/communityService";

import { getPosts } from "../../services/postService";

import CommunityIcon from "../../components/common/CommunityIcon";
import PostCard from "../../components/posts/PostCard";

import { Skeleton, PostSkeleton } from "../../components/common/Skeleton";

const CommunityDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  // COMMUNITY STATE

  const [community, setCommunity] = useState(null);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [communityError, setCommunityError] = useState(false);

  const [joining, setJoining] = useState(false);

  // POST STATE

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(false);

  const [totalPosts, setTotalPosts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);

  const [communityRetry, setCommunityRetry] = useState(0);

  const [postsRetry, setPostsRetry] = useState(0);

  // RESET PAGINATION WHEN COMMUNITY CHANGES

  useEffect(() => {
    setPage(1);
    setSort("new");
  }, [id]);

  // FETCH COMMUNITY

  useEffect(() => {
    let cancelled = false;

    const fetchCommunity = async () => {
      try {
        setCommunityLoading(true);
        setCommunityError(false);
        setCommunity(null);

        const data = await getCommunityById(id);

        if (!cancelled) {
          setCommunity(data);
        }
      } catch {
        if (!cancelled) {
          setCommunityError(true);
        }
      } finally {
        if (!cancelled) {
          setCommunityLoading(false);
        }
      }
    };

    fetchCommunity();

    return () => {
      cancelled = true;
    };
  }, [id, communityRetry]);

  // FETCH COMMUNITY POSTS

  useEffect(() => {
    let cancelled = false;

    const fetchPosts = async () => {
      try {
        setPostsLoading(true);
        setPostsError(false);

        const data = await getPosts({
          community: id,
          sort,
          page,
        });

        if (!cancelled) {
          setPosts(data.posts || []);
          setTotalPosts(data.totalPosts || 0);
          setTotalPages(data.totalPages || 1);
        }
      } catch {
        if (!cancelled) {
          setPostsError(true);
        }
      } finally {
        if (!cancelled) {
          setPostsLoading(false);
        }
      }
    };

    fetchPosts();

    return () => {
      cancelled = true;
    };
  }, [id, sort, page, postsRetry]);

  // CHECK MEMBERSHIP

  const isJoined =
    !!user?._id &&
    (community?.members || []).some(
      (member) => String(member._id || member) === String(user._id),
    );

  // JOIN OR LEAVE COMMUNITY

  const handleJoin = async () => {
    if (joining || !community) return;

    try {
      setJoining(true);

      const data = await toggleMembership(id);

      setCommunity((prev) =>
        prev?._id === id
          ? {
              ...prev,
              members: data.community.members,
            }
          : prev,
      );

      toast.success(data.isMember ? "Community joined" : "Community left");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update membership",
      );
    } finally {
      setJoining(false);
    }
  };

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

  // COMMUNITY HEADER LOADING

  if (communityLoading) {
    return (
      <div
        role="status"
        aria-label="Loading community"
        className="w-full min-w-0"
      >
        <Skeleton className="mb-6 h-4 w-32" />

        <div className="mb-5 flex items-center gap-4">
          <Skeleton className="size-20 shrink-0 rounded-full" />

          <div className="min-w-0 flex-1 space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>

          <Skeleton className="h-9 w-20 shrink-0 rounded-full" />
        </div>

        <div className="mb-5 space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>

        <div className="border-t border-campus-border">
          {Array.from({ length: 4 }).map((_, index) => (
            <PostSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // COMMUNITY ERROR STATE

  if (communityError || !community) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <Users size={40} strokeWidth={1.5} className="mb-4 text-campus-muted" />

        <h2 className="text-lg font-semibold">Unable to load community</h2>

        <p className="mt-2 text-sm text-campus-muted">
          This community may be unavailable.
        </p>

        <button
          type="button"
          onClick={() => setCommunityRetry((prev) => prev + 1)}
          className="campus-button-secondary mt-5"
        >
          <RefreshCw size={16} />
          Try again
        </button>

        <Link to="/communities" className="mt-4 text-sm text-campus-primary">
          Browse communities
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 animate-fade-in">
      {/* BACK LINK */}

      <Link
        to="/communities"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-campus-muted hover:text-campus-text"
      >
        <ArrowLeft size={17} />
        All communities
      </Link>

      {/* COMMUNITY HEADER */}

      <section className="border-b border-campus-border pb-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <CommunityIcon
            community={community}
            size="xl"
            className="max-sm:size-14"
          />

          <div className="min-w-0 flex-1">
            <h1 className="wrap-break-word text-xl font-bold tracking-tight sm:text-2xl">
              c/{community.slug || community.name}
            </h1>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-campus-muted sm:text-sm">
              <span>{community.members?.length || 0} members</span>

              {!postsLoading && !postsError && (
                <>
                  <span>·</span>
                  <span>{totalPosts} posts</span>
                </>
              )}
            </div>
          </div>

          {/* MEMBERSHIP BUTTON */}

          <button
            type="button"
            disabled={joining}
            onClick={handleJoin}
            aria-label={isJoined ? "Leave community" : "Join community"}
            className={`
              inline-flex min-w-[80px] shrink-0
              items-center justify-center gap-2
              rounded-full px-4 py-2.5
              text-sm font-semibold transition-colors
              disabled:opacity-60
              ${
                isJoined
                  ? "border border-campus-border bg-campus-surface text-campus-text hover:bg-campus-border"
                  : "bg-campus-primary text-campus-on-primary hover:bg-campus-hover"
              }
            `}
          >
            {joining ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : isJoined ? (
              <>
                <Check size={16} />
                Joined
              </>
            ) : (
              "Join"
            )}
          </button>
        </div>

        {/* COMMUNITY DESCRIPTION */}

        <p className="mt-4 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-campus-muted">
          {community.description}
        </p>
      </section>

      {/* DISCUSSION TOOLBAR */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-campus-border py-3">
        {/* SORT OPTIONS */}

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={sort === "new"}
            onClick={() => handleSort("new")}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${
              sort === "new"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <Clock3 size={16} />
            Latest
          </button>

          <button
            type="button"
            aria-pressed={sort === "top"}
            onClick={() => handleSort("top")}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${
              sort === "top"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <TrendingUp size={16} />
            Top
          </button>
        </div>

        {/* CREATE POST */}

        {isJoined && (
          <Link
            to="/create-post"
            state={{
              community: community.name,
              communityId: community._id,
            }}
            className="inline-flex items-center gap-2 rounded-full bg-campus-primary px-4 py-2 text-sm font-semibold text-campus-on-primary hover:bg-campus-hover"
          >
            <Plus size={17} />
            Create post
          </Link>
        )}
      </div>

      {/* POST LOADING STATE */}

      {postsLoading ? (
        <div role="status" aria-label="Loading posts">
          {Array.from({ length: 4 }).map((_, index) => (
            <PostSkeleton key={index} />
          ))}
        </div>
      ) : postsError ? (
        /* POST ERROR STATE */

        <div className="py-14 text-center">
          <p className="font-medium">Unable to load discussions</p>

          <button
            type="button"
            onClick={() => setPostsRetry((prev) => prev + 1)}
            className="campus-button-secondary mt-4"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : posts.length === 0 ? (
        /* EMPTY STATE */

        <div className="flex flex-col items-center py-16 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-campus-surface">
            <MessageSquare
              size={26}
              strokeWidth={1.6}
              className="text-campus-muted"
            />
          </div>

          <h2 className="font-semibold">No discussions yet</h2>

          <p className="mt-2 text-sm text-campus-muted">
            {isJoined
              ? "Be the first to start a conversation."
              : "Join this community to start posting."}
          </p>

          {isJoined ? (
            <Link
              to="/create-post"
              state={{
                community: community.name,
                communityId: community._id,
              }}
              className="campus-button-primary mt-4"
            >
              <Plus size={16} />
              Create post
            </Link>
          ) : (
            <button
              type="button"
              disabled={joining}
              onClick={handleJoin}
              className="campus-button-primary mt-4"
            >
              {joining ? "Joining..." : "Join community"}
            </button>
          )}
        </div>
      ) : (
        /* DISCUSSION FEED */

        <div className="divide-y divide-campus-border">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {/* PAGINATION */}

      {!postsLoading && !postsError && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-campus-border py-5">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => handlePage(page - 1)}
            className="campus-button-secondary disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-xs text-campus-muted">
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

export default CommunityDetails;
