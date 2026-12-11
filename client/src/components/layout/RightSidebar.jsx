import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { ArrowUp, ArrowRight, RefreshCw } from "lucide-react";

import { getCommunities } from "../../services/communityService";
import { getPosts } from "../../services/postService";

import CommunityIcon from "../common/CommunityIcon";

import { SidebarSkeleton, TrendingSkeleton } from "../common/Skeleton";

const RightSidebar = () => {
  const location = useLocation();

  // COMMUNITY STATE

  const [communities, setCommunities] = useState([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [communitiesError, setCommunitiesError] = useState(false);

  // POSTS STATE

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(false);

  // RETRY STATE

  const [communityRetry, setCommunityRetry] = useState(0);
  const [postRetry, setPostRetry] = useState(0);

  // FETCH POPULAR COMMUNITIES

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const fetchCommunities = async () => {
      const currentRequest = ++requestId;

      try {
        setCommunitiesLoading(true);
        setCommunitiesError(false);

        const data = await getCommunities();

        const popular = [...data]
          .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0))
          .slice(0, 5);

        if (!cancelled && currentRequest === requestId) {
          setCommunities(popular);
        }
      } catch {
        if (!cancelled && currentRequest === requestId) {
          setCommunitiesError(true);
        }
      } finally {
        if (!cancelled && currentRequest === requestId) {
          setCommunitiesLoading(false);
        }
      }
    };

    fetchCommunities();

    window.addEventListener("communities:updated", fetchCommunities);

    return () => {
      cancelled = true;

      window.removeEventListener("communities:updated", fetchCommunities);
    };
  }, [location.pathname, communityRetry]);

  // FETCH TOP DISCUSSIONS

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const fetchPosts = async () => {
      const currentRequest = ++requestId;

      try {
        setPostsLoading(true);
        setPostsError(false);

        const data = await getPosts({
          sort: "top",
          page: 1,
        });

        if (!cancelled && currentRequest === requestId) {
          setPosts((data.posts || []).slice(0, 3));
        }
      } catch {
        if (!cancelled && currentRequest === requestId) {
          setPostsError(true);
        }
      } finally {
        if (!cancelled && currentRequest === requestId) {
          setPostsLoading(false);
        }
      }
    };

    fetchPosts();

    window.addEventListener("posts:updated", fetchPosts);

    return () => {
      cancelled = true;

      window.removeEventListener("posts:updated", fetchPosts);
    };
  }, [location.pathname, postRetry]);

  // CALCULATE POST SCORE

  const getScore = (post) => {
    return (post.upvotes?.length || 0) - (post.downvotes?.length || 0);
  };

  return (
    <aside className="flex w-full min-w-0 flex-col gap-4">
      {/* POPULAR COMMUNITIES */}

      <section className="campus-panel overflow-hidden p-4">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-campus-muted">
          Popular communities
        </h2>

        {communitiesLoading ? (
          /* SKELETON LOADER */

          <div role="status" aria-label="Loading popular communities">
            <SidebarSkeleton count={5} />
          </div>
        ) : communitiesError ? (
          /* ERROR STATE */

          <div className="py-4 text-center">
            <p className="text-sm text-campus-muted">
              Unable to load communities.
            </p>

            <button
              type="button"
              onClick={() => setCommunityRetry((prev) => prev + 1)}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-campus-primary"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        ) : communities.length === 0 ? (
          /* EMPTY STATE */

          <p className="py-4 text-sm text-campus-muted">
            No communities available yet.
          </p>
        ) : (
          /* COMMUNITY LIST */

          <div className="space-y-1">
            {communities.map((community) => (
              <Link
                key={community._id}
                to={`/communities/${community._id}`}
                className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-campus-surface"
              >
                <CommunityIcon community={community} size="md" />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-campus-text">
                    c/{community.slug || community.name}
                  </p>

                  <p className="text-xs text-campus-muted">
                    {community.members?.length || 0} members
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Link
          to="/communities"
          className="mt-3 inline-flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-campus-primary hover:underline"
        >
          Explore communities
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* TOP DISCUSSIONS */}

      <section className="campus-panel overflow-hidden p-4">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-campus-muted">
          Top discussions
        </h2>

        {postsLoading ? (
          /* SKELETON LOADER */

          <div role="status" aria-label="Loading top discussions">
            <TrendingSkeleton count={3} />
          </div>
        ) : postsError ? (
          /* ERROR STATE */

          <div className="py-4 text-center">
            <p className="text-sm text-campus-muted">
              Unable to load discussions.
            </p>

            <button
              type="button"
              onClick={() => setPostRetry((prev) => prev + 1)}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-campus-primary"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          /* EMPTY STATE */

          <p className="py-4 text-sm text-campus-muted">
            No discussions available yet.
          </p>
        ) : (
          /* POST LIST */

          <div className="divide-y divide-campus-border">
            {posts.map((post) => (
              <div key={post._id} className="py-3 first:pt-0 last:pb-0">
                <div className="mb-2 flex items-center gap-2">
                  <CommunityIcon community={post.community} size="xs" />

                  <span className="min-w-0 truncate text-xs text-campus-muted">
                    c/
                    {post.community?.slug ||
                      post.community?.name ||
                      "community"}
                  </span>
                </div>

                <Link
                  to={`/posts/${post._id}`}
                  className="line-clamp-2 wrap-break-word text-sm font-medium leading-relaxed text-campus-text hover:text-campus-primary"
                >
                  {post.title}
                </Link>

                <div className="mt-2 flex items-center gap-1 text-xs text-campus-muted">
                  <ArrowUp size={13} />

                  <span>{getScore(post)} points</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MINIMAL FOOTER */}

      <footer className="px-2 py-1">
        <p className="text-[11px] text-campus-muted">
          CampusBuzz © {new Date().getFullYear()}
        </p>
      </footer>
    </aside>
  );
};

export default RightSidebar;
