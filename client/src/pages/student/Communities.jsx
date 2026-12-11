import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Users,
  Compass,
  Check,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

import {
  getCommunities,
  toggleMembership,
} from "../../services/communityService";

import CommunityIcon from "../../components/common/CommunityIcon";

import { CommunitySkeleton } from "../../components/common/Skeleton";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";

const Communities = () => {
  const { user } = useAuth();

  // STATE

  const [communities, setCommunities] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [sort, setSort] = useState("popular");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [joiningId, setJoiningId] = useState(null);

  // FETCH COMMUNITIES

  useEffect(() => {
    let cancelled = false;

    const fetchCommunities = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getCommunities();

        if (!cancelled) {
          setCommunities(data || []);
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

    fetchCommunities();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  // CHECK MEMBERSHIP

  const isJoined = (community) => {
    if (!user?._id) return false;

    return (
      community.members?.some(
        (member) => String(member._id || member) === String(user._id),
      ) ?? false
    );
  };

  // JOIN OR LEAVE COMMUNITY

  const handleJoin = async (id) => {
    if (joiningId) return;

    try {
      setJoiningId(id);

      const data = await toggleMembership(id);

      setCommunities((prev) =>
        prev.map((community) =>
          community._id === id
            ? {
                ...community,
                members: data.community.members,
              }
            : community,
        ),
      );

      toast.success(data.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update membership",
      );
    } finally {
      setJoiningId(null);
    }
  };

  // SEARCH, FILTER AND SORT

  const filteredCommunities = communities
    .filter((community) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        (community.name || "").toLowerCase().includes(query) ||
        (community.description || "").toLowerCase().includes(query) ||
        (community.slug || "").toLowerCase().includes(query);

      const matchesTab = activeTab === "all" || isJoined(community);

      return matchesSearch && matchesTab;
    })
    .sort((a, b) => {
      if (sort === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }

      return (b.members?.length || 0) - (a.members?.length || 0);
    });

  const joinedCount = communities.filter(isJoined).length;

  const resetFilters = () => {
    setSearch("");
    setActiveTab("all");
    setSort("popular");
  };

  return (
    <div className="w-full min-w-0 space-y-5 animate-fade-in">
      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Explore communities
        </h1>

        <p className="mt-1 text-sm text-campus-muted">
          Find your people. Explore your interests.
        </p>
      </div>

      {/* DISCOVERY BANNER */}

      <section className="rounded-2xl border border-campus-border bg-campus-secondary p-5 sm:p-6">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-campus-primary/10 text-campus-primary">
          <Compass size={26} strokeWidth={1.8} />
        </div>

        <h2 className="text-xl font-bold">Discover your campus.</h2>

        <p className="mt-2 max-w-lg text-sm leading-relaxed text-campus-muted">
          Join communities that match your interests, connect with students and
          be part of the conversation.
        </p>

        <div className="mt-5 flex items-center gap-8">
          <div>
            <p className="text-2xl font-bold">
              {loading ? "—" : communities.length}
            </p>

            <p className="text-xs text-campus-muted">Communities</p>
          </div>

          <div>
            <p className="text-2xl font-bold">{loading ? "—" : joinedCount}</p>

            <p className="text-xs text-campus-muted">Joined</p>
          </div>
        </div>
      </section>

      {/* SEARCH */}

      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-campus-muted"
        />

        <input
          type="search"
          aria-label="Search communities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search communities..."
          className="w-full rounded-xl border border-campus-border bg-campus-card py-3 pl-11 pr-10 text-sm outline-none transition-colors focus:border-campus-primary"
        />

        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-text"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* FILTER TOOLBAR */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-campus-border pb-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === "all"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <Users size={16} />
            All
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "joined"}
            onClick={() => setActiveTab("joined")}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === "joined"
                ? "bg-campus-surface text-campus-primary"
                : "text-campus-muted hover:bg-campus-surface"
            }`}
          >
            <Check size={16} />
            Joined ({joinedCount})
          </button>
        </div>

        {/* CUSTOM SORT DROPDOWN */}

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger
            aria-label="Sort communities"
            className="w-full sm:w-[180px]"
          >
            <SelectValue placeholder="Sort communities" />
          </SelectTrigger>

          <SelectContent align="end">
            <SelectItem value="popular">Most popular</SelectItem>

            <SelectItem value="newest">Newest first</SelectItem>

            <SelectItem value="name">Name A–Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div
          role="status"
          aria-label="Loading communities"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <CommunitySkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className="flex flex-col items-center py-16 text-center">
          <h2 className="font-semibold">Unable to load communities</h2>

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
      ) : filteredCommunities.length === 0 ? (
        /* EMPTY STATE */

        <div className="flex flex-col items-center py-16 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-campus-surface">
            <Compass size={26} className="text-campus-muted" />
          </div>

          <h2 className="font-semibold">No communities found</h2>

          <p className="mt-2 text-sm text-campus-muted">
            Try another search or explore all communities.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="campus-button-secondary mt-4"
          >
            Explore communities
          </button>
        </div>
      ) : (
        /* COMMUNITY CARDS */

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredCommunities.map((community) => {
            const joined = isJoined(community);
            const joining = joiningId === community._id;

            return (
              <article
                key={community._id}
                className="flex min-w-0 flex-col rounded-xl border border-campus-border bg-campus-card p-4 transition-colors hover:border-campus-primary/40"
              >
                {/* COMMUNITY HEADER */}

                <div className="flex items-center gap-3">
                  <CommunityIcon community={community} size="lg" />

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/communities/${community._id}`}
                      className="block truncate font-semibold hover:text-campus-primary"
                    >
                      {community.name}
                    </Link>

                    <p className="truncate text-xs text-campus-muted">
                      c/{community.slug}
                    </p>
                  </div>
                </div>

                {/* DESCRIPTION */}

                <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-relaxed text-campus-muted">
                  {community.description || "Explore this campus community."}
                </p>

                {/* CARD FOOTER */}

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <div className="flex items-center gap-1.5 text-xs text-campus-muted">
                    <Users size={15} />

                    <span>{community.members?.length || 0} members</span>
                  </div>

                  <button
                    type="button"
                    disabled={joiningId !== null}
                    onClick={() => handleJoin(community._id)}
                    className={`inline-flex min-w-20 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                      joined
                        ? "border border-campus-border text-campus-text hover:bg-campus-surface"
                        : "bg-campus-primary text-campus-on-primary hover:bg-campus-hover"
                    }`}
                  >
                    {joining ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : joined ? (
                      <>
                        <Check size={14} />
                        Joined
                      </>
                    ) : (
                      "Join"
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Communities;
