import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Users, Plus, FileText, Inbox, Check } from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
  getCommunityById,
  toggleMembership,
} from "../../services/communityService";

import axiosInstance from "../../lib/axios";
import PostCard from "../../components/posts/PostCard";

const CommunityDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [postsError, setPostsError] = useState(false);

  // FETCH COMMUNITY AND POSTS

  useEffect(() => {
    let cancelled = false;

    const fetchCommunity = async () => {
      try {
        setLoading(true);
        setCommunity(null);
        setPosts([]);
        setTotalPosts(0);
        setPostsError(false);

        const data = await getCommunityById(id);

        if (cancelled) return;

        setCommunity(data);

        try {
          const response = await axiosInstance.get("/posts", {
            params: {
              community: id,
              sort: "new",
            },
          });

          if (cancelled) return;

          setPosts(response.data.posts);
          setTotalPosts(response.data.totalPosts);
        } catch (error) {
          if (cancelled) return;

          setPostsError(true);

          toast.error("Failed to load community posts");
        }
      } catch (error) {
        if (cancelled) return;

        setCommunity(null);

        toast.error(
          error.response?.data?.message || "Failed to load community",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCommunity();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // JOIN OR LEAVE COMMUNITY

  const handleJoin = async () => {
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

      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setJoining(false);
    }
  };

  // CHECK MEMBERSHIP

  const isJoined = community?.members.some((member) => member === user?._id);

  // LOADING STATE

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-9 h-9 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

        <p className="text-sm text-campus-muted mt-4">Loading community...</p>
      </div>
    );
  }

  // COMMUNITY NOT FOUND

  if (!community) {
    return (
      <div className="bg-campus-card border border-campus-border rounded-2xl p-12 text-center">
        <Inbox size={44} className="mx-auto text-campus-primary" />

        <h1 className="text-xl font-bold mt-4">Community not found</h1>

        <Link
          to="/communities"
          className="inline-block mt-5 text-campus-primary font-semibold"
        >
          Explore Communities
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* BACK BUTTON */}

      <Link
        to="/communities"
        className="inline-flex items-center gap-2 text-sm text-campus-muted hover:text-campus-primary"
      >
        <ArrowLeft size={18} />
        All Communities
      </Link>

      {/* COMMUNITY HEADER */}

      <section className="bg-campus-card border border-campus-border rounded-2xl overflow-hidden">
        {/* BANNER */}

        <div className="relative overflow-hidden bg-campus-secondary text-white p-6 sm:p-8">
          <div className="absolute -top-16 -right-10 w-48 h-48 bg-white/5 rounded-full" />

          <div className="relative">
            <p className="text-xs uppercase tracking-widest text-white/60 mb-2">
              CampusBuzz Community
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold">
              The {community.name} Community
            </h1>

            <p className="text-sm text-white/70 mt-2">
              Connect with students who share your interests.
            </p>
          </div>
        </div>

        {/* COMMUNITY INFORMATION */}

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            {/* COMMUNITY ICON */}

            <div className="w-16 h-16 shrink-0 rounded-2xl flex items-center justify-center bg-campus-primary/10 text-campus-primary">
              {community.icon ? (
                <span className="text-3xl">{community.icon}</span>
              ) : (
                <Users size={32} />
              )}
            </div>

            {/* COMMUNITY NAME */}

            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold">c/{community.name}</h2>

              <div className="flex items-center gap-2 text-sm text-campus-muted mt-1">
                <Users size={16} />
                {community.members.length.toLocaleString()} members
              </div>
            </div>

            {/* JOIN BUTTON */}

            <button
              onClick={handleJoin}
              disabled={joining}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50 ${
                isJoined
                  ? "bg-campus-secondary border border-campus-border text-campus-text hover:border-campus-primary"
                  : "bg-campus-primary text-white hover:bg-campus-hover"
              }`}
            >
              {isJoined && !joining && <Check size={16} />}

              {joining ? "Please wait..." : isJoined ? "Joined" : "Join"}
            </button>
          </div>

          {/* DESCRIPTION */}

          <p className="text-sm text-campus-muted leading-relaxed mt-5">
            {community.description}
          </p>

          {/* COMMUNITY ACTIONS */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-campus-border mt-5 pt-5">
            <div className="flex items-center gap-2 text-sm text-campus-muted">
              <FileText size={18} />

              {postsError
                ? "Post count unavailable"
                : `${totalPosts} ${totalPosts === 1 ? "Post" : "Posts"}`}
            </div>

            {isJoined ? (
              <Link
                to="/create-post"
                state={{
                  community: community.name,
                  communityId: community._id,
                }}
                className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-4 py-3 rounded-xl text-sm font-semibold"
              >
                <Plus size={18} />
                Create Post
              </Link>
            ) : (
              <button
                onClick={() =>
                  toast.error("Join this community to create a post")
                }
                className="flex items-center gap-2 bg-campus-secondary border border-campus-border text-campus-muted px-4 py-3 rounded-xl text-sm font-semibold"
              >
                <Plus size={18} />
                Create Post
              </button>
            )}
          </div>
        </div>
      </section>

      {/* COMMUNITY POSTS */}

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Community Posts</h2>

        <span className="text-xs text-campus-muted">Latest first</span>
      </div>

      {postsError ? (
        <div className="bg-campus-card border border-campus-border rounded-2xl p-8 text-center text-campus-muted">
          Unable to load community posts.
        </div>
      ) : posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <div className="bg-campus-card border border-campus-border rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto bg-campus-primary/10 text-campus-primary rounded-2xl flex items-center justify-center">
            <Inbox size={32} />
          </div>

          <h3 className="font-bold text-lg mt-4">No posts yet</h3>

          <p className="text-sm text-campus-muted mt-2">
            Be the first to start a conversation.
          </p>

          {isJoined ? (
            <Link
              to="/create-post"
              state={{
                community: community.name,
                communityId: community._id,
              }}
              className="inline-block mt-5 bg-campus-primary text-white px-5 py-3 rounded-xl text-sm font-semibold"
            >
              Create First Post
            </Link>
          ) : (
            <button
              onClick={handleJoin}
              disabled={joining}
              className="inline-block mt-5 bg-campus-primary text-white px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              {joining ? "Joining..." : "Join Community"}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CommunityDetails;
