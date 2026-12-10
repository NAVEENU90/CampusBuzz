import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Flame,
  TrendingUp,
  MessagesSquare,
  GraduationCap,
  ChevronRight,
  ArrowRight,
  ArrowUp,
  Plus,
  LoaderCircle,
} from "lucide-react";

import { getCommunities } from "../../services/communityService";
import { getPosts } from "../../services/postService";

const RightSidebar = () => {
  const location = useLocation();

  const [communities, setCommunities] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);

  const [loadingCommunities, setLoadingCommunities] = useState(true);

  const [loadingPosts, setLoadingPosts] = useState(true);

  const [communityError, setCommunityError] = useState(false);
  const [postError, setPostError] = useState(false);

  // FETCH POPULAR COMMUNITIES

  useEffect(() => {
    let cancelled = false;

    const fetchCommunities = async () => {
      try {
        setLoadingCommunities(true);
        setCommunityError(false);

        const data = await getCommunities();

        const popular = [...data]
          .sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0))
          .slice(0, 5);

        if (!cancelled) {
          setCommunities(popular);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setCommunityError(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingCommunities(false);
        }
      }
    };

    fetchCommunities();

    window.addEventListener("communities:updated", fetchCommunities);

    return () => {
      cancelled = true;

      window.removeEventListener("communities:updated", fetchCommunities);
    };
  }, [location.pathname]);

  // FETCH TRENDING POSTS

  useEffect(() => {
    let cancelled = false;

    const fetchTrendingPosts = async () => {
      try {
        setLoadingPosts(true);
        setPostError(false);

        const data = await getPosts({
          sort: "top",
          page: 1,
        });

        if (!cancelled) {
          setTrendingPosts(data.posts.slice(0, 3));
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setPostError(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingPosts(false);
        }
      }
    };

    fetchTrendingPosts();

    window.addEventListener("posts:updated", fetchTrendingPosts);

    return () => {
      cancelled = true;

      window.removeEventListener("posts:updated", fetchTrendingPosts);
    };
  }, [location.pathname]);

  // CALCULATE POST SCORE

  const getScore = (post) => {
    return (post.upvotes?.length || 0) - (post.downvotes?.length || 0);
  };

  return (
    <aside className="hidden xl:flex w-80 shrink-0 flex-col gap-5">
      {/* POPULAR COMMUNITIES */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <Flame size={21} className="text-campus-primary" />

          <h2 className="font-bold text-base">Popular Communities</h2>
        </div>

        {loadingCommunities ? (
          <div className="flex justify-center py-6">
            <LoaderCircle
              size={24}
              className="animate-spin text-campus-primary"
            />
          </div>
        ) : communityError ? (
          <p className="text-xs text-red-400 py-4">
            Unable to load communities.
          </p>
        ) : communities.length > 0 ? (
          <div className="space-y-2">
            {communities.map((community) => (
              <Link
                key={community._id}
                to={`/communities/${community._id}`}
                className="group flex items-center gap-3 p-2 rounded-xl hover:bg-campus-bg transition-colors"
              >
                {/* COMMUNITY ICON */}

                <div className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center bg-campus-primary/10 text-campus-primary">
                  {community.icon ? (
                    <span className="text-2xl">{community.icon}</span>
                  ) : (
                    <MessagesSquare size={21} />
                  )}
                </div>

                {/* COMMUNITY DETAILS */}

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold truncate">
                    c/{community.name}
                  </h3>

                  <p className="text-xs text-campus-muted mt-1">
                    {(community.members?.length || 0).toLocaleString()} members
                  </p>
                </div>

                <ChevronRight
                  size={16}
                  className="text-campus-muted group-hover:text-campus-primary transition-colors"
                />
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-campus-muted py-4">
            No communities available yet.
          </p>
        )}

        <Link
          to="/communities"
          className="flex items-center justify-center gap-2 border-t border-campus-border mt-4 pt-4 text-sm font-semibold text-campus-primary hover:underline"
        >
          Explore all communities
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* TRENDING DISCUSSIONS */}

      <section className="bg-campus-card border border-campus-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={21} className="text-campus-primary" />

          <h2 className="font-bold text-base">Trending Discussions</h2>
        </div>

        {loadingPosts ? (
          <div className="flex justify-center py-6">
            <LoaderCircle
              size={24}
              className="animate-spin text-campus-primary"
            />
          </div>
        ) : postError ? (
          <p className="text-xs text-red-400 py-4">
            Unable to load trending posts.
          </p>
        ) : trendingPosts.length > 0 ? (
          <div className="space-y-4">
            {trendingPosts.map((post, index) => (
              <Link
                key={post._id}
                to={`/posts/${post._id}`}
                className="group flex items-start gap-3"
              >
                {/* RANK */}

                <span className="text-xl font-bold text-campus-primary/60">
                  {String(index + 1).padStart(2, "0")}
                </span>

                {/* POST DETAILS */}

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-campus-muted mb-1">
                    c/{post.community?.name || "Community"}
                  </p>

                  <h3 className="text-sm font-semibold leading-relaxed group-hover:text-campus-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <div className="flex items-center gap-1.5 mt-2 text-campus-muted text-xs">
                    <ArrowUp size={14} />
                    {getScore(post)} points
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-4 text-center">
            <MessagesSquare
              size={28}
              className="mx-auto text-campus-muted mb-3"
            />

            <p className="text-sm text-campus-muted">No discussions yet.</p>
          </div>
        )}

        <Link
          to="/"
          className="flex items-center justify-center gap-2 border-t border-campus-border mt-5 pt-4 text-sm font-semibold text-campus-primary hover:underline"
        >
          Explore discussions
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* COMMUNITY BANNER */}

      <section className="relative overflow-hidden bg-campus-secondary text-white rounded-2xl p-6">
        <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/5" />

        <div className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/5" />

        <div className="relative">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4">
            <GraduationCap size={26} />
          </div>

          <h2 className="text-xl font-bold">Better together.</h2>

          <p className="text-white/70 text-sm leading-relaxed mt-3">
            A space for every student, every idea and every conversation.
          </p>

          <Link
            to="/create-post"
            className="flex items-center justify-center gap-2 w-full mt-5 py-3 rounded-xl bg-campus-primary hover:bg-campus-hover text-white text-sm font-semibold transition-colors"
          >
            <Plus size={18} />
            Start a discussion
          </Link>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="px-2 text-xs text-campus-muted leading-relaxed">
        <p>Built for students, by students.</p>

        <p className="mt-2">© {new Date().getFullYear()} CampusBuzz</p>
      </footer>
    </aside>
  );
};

export default RightSidebar;
