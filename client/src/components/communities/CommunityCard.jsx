import { Link } from "react-router-dom";
import {
  Users,
  Plus,
  Check,
  ArrowUpRight,
  LoaderCircle,
  MessagesSquare,
} from "lucide-react";

const CommunityCard = ({ community, onToggleJoin, joining = false }) => {
  const communityId = community._id || community.id;

  return (
    <article className="bg-campus-card border border-campus-border rounded-2xl p-4 flex flex-col hover:shadow-md transition-all">
      {/* COMMUNITY BANNER */}

      <div className="h-24 rounded-xl flex items-center justify-center bg-campus-primary/10 border border-campus-primary/10">
        {community.icon ? (
          <span className="text-5xl">{community.icon}</span>
        ) : (
          <MessagesSquare size={40} className="text-campus-primary" />
        )}
      </div>

      {/* COMMUNITY NAME */}

      <div className="flex items-center justify-between gap-2 mt-4">
        <Link
          to={`/communities/${communityId}`}
          className="font-bold text-lg hover:text-campus-primary"
        >
          c/{community.name}
        </Link>

        <Link
          to={`/communities/${communityId}`}
          aria-label={`View ${community.name} community`}
          className="text-campus-muted hover:text-campus-primary"
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>

      {/* DESCRIPTION */}

      <p className="text-sm text-campus-muted leading-relaxed mt-2 flex-1">
        {community.description}
      </p>

      {/* MEMBER COUNT */}

      <div className="flex items-center gap-2 text-sm text-campus-muted mt-4">
        <Users size={17} />

        <span>{(community.members || 0).toLocaleString()} members</span>
      </div>

      {/* JOIN / LEAVE BUTTON */}

      <button
        type="button"
        onClick={() => onToggleJoin(communityId)}
        disabled={joining}
        aria-pressed={community.isJoined}
        className={`w-full flex items-center justify-center gap-2 py-3 mt-4 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
          community.isJoined
            ? "bg-campus-bg text-campus-text hover:bg-campus-primary/10 hover:text-campus-primary"
            : "bg-campus-primary hover:bg-campus-hover text-white"
        }`}
      >
        {joining ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />

            {community.isJoined ? "Leaving..." : "Joining..."}
          </>
        ) : community.isJoined ? (
          <>
            <Check size={18} />
            Joined
          </>
        ) : (
          <>
            <Plus size={18} />
            Join Community
          </>
        )}
      </button>
    </article>
  );
};

export default CommunityCard;
