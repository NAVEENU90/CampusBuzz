import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getCommunities,
  toggleMembership,
} from "../../services/communityService";

import {
  Search,
  Users,
  Compass,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import CommunityCard from "../../components/communities/CommunityCard";

const Communities = () => {
  const { user } = useAuth();

  const [communities, setCommunities] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);

  // FETCH COMMUNITIES
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        setLoading(true);

        const data = await getCommunities();

        setCommunities(data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load communities",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, []);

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
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setJoiningId(null);
    }
  };

  // SEARCH AND FILTER
  const filteredCommunities = communities.filter((community) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      community.name.toLowerCase().includes(query) ||
      community.description.toLowerCase().includes(query);

    const matchesTab = activeTab === "all" || isJoined(community);

    return matchesSearch && matchesTab;
  });

  // JOINED COMMUNITY COUNT
  const joinedCount = communities.filter((community) =>
    isJoined(community),
  ).length;

  return (
    <div className="space-y-5">
      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Communities
        </h1>

        <p className="text-sm text-campus-muted mt-2">
          Find your people. Explore your interests.
        </p>
      </div>

      {/* COMMUNITY BANNER */}

      <section className="bg-campus-secondary text-white rounded-2xl p-6">
        <Compass size={32} className="mb-4" />

        <h2 className="text-xl sm:text-2xl font-bold">Discover your campus.</h2>

        <p className="text-sm text-white/70 mt-2 leading-relaxed">
          Join communities that match your interests, connect with students and
          be part of the conversation.
        </p>

        <div className="flex flex-wrap gap-6 mt-5">
          <div>
            <p className="text-2xl font-bold">{communities.length}</p>

            <p className="text-xs text-white/70">Communities</p>
          </div>

          <div>
            <p className="text-2xl font-bold">{joinedCount}</p>

            <p className="text-xs text-white/70">Joined</p>
          </div>
        </div>
      </section>

      {/* SEARCH */}

      <div className="relative">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
        />

        <input
          type="search"
          aria-label="Search communities"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search communities..."
          className="w-full h-13 bg-campus-card border border-campus-border rounded-xl pl-12 pr-4 text-sm outline-none focus:border-campus-primary"
        />
      </div>

      {/* FILTER TABS */}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
            activeTab === "all"
              ? "bg-campus-primary text-white"
              : "bg-campus-card text-campus-muted"
          }`}
        >
          <Users size={18} />
          All Communities
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("joined")}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
            activeTab === "joined"
              ? "bg-campus-primary text-white"
              : "bg-campus-card text-campus-muted"
          }`}
        >
          <CheckCircle2 size={18} />
          Joined ({joinedCount})
        </button>
      </div>

      {/* COMMUNITY CARDS */}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <LoaderCircle
            size={32}
            className="animate-spin text-campus-primary"
          />
        </div>
      ) : filteredCommunities.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredCommunities.map((community) => (
            <CommunityCard
              key={community._id}
              community={{
                ...community,
                id: community._id,
                members: community.members?.length || 0,
                isJoined: isJoined(community),
              }}
              onToggleJoin={handleJoin}
              joining={joiningId === community._id}
            />
          ))}
        </div>
      ) : (
        <div className="bg-campus-card border border-campus-border rounded-2xl p-12 text-center">
          <Search size={40} className="mx-auto text-campus-primary" />

          <h2 className="font-bold text-lg mt-4">No communities found</h2>

          <p className="text-sm text-campus-muted mt-2">
            Try another search or explore all communities.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveTab("all");
            }}
            className="mt-5 px-5 py-3 bg-campus-primary text-white rounded-xl text-sm font-medium"
          >
            Explore Communities
          </button>
        </div>
      )}
    </div>
  );
};

export default Communities;
