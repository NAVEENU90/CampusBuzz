import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  House,
  Compass,
  MessagesSquare,
  User,
  Settings,
  ChevronDown,
  Plus,
  X,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getCommunities } from "../../services/communityService";

import CommunityIcon from "../common/CommunityIcon";
import { SidebarSkeleton, Skeleton } from "../common/Skeleton";

const Sidebar = ({ isOpen, onClose, collapsed = false }) => {
  const { user } = useAuth();
  const location = useLocation();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [retry, setRetry] = useState(0);

  // FETCH COMMUNITIES

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    const fetchCommunities = async () => {
      const currentRequest = ++requestId;

      try {
        setLoading(true);
        setError(false);

        const data = await getCommunities();

        if (!cancelled && currentRequest === requestId) {
          setCommunities(data || []);
        }
      } catch {
        if (!cancelled && currentRequest === requestId) {
          setError(true);
        }
      } finally {
        if (!cancelled && currentRequest === requestId) {
          setLoading(false);
        }
      }
    };

    fetchCommunities();

    window.addEventListener("communities:updated", fetchCommunities);

    return () => {
      cancelled = true;

      window.removeEventListener("communities:updated", fetchCommunities);
    };
  }, [user?._id, location.pathname, retry]);

  // FILTER JOINED COMMUNITIES

  const joinedCommunities = communities.filter(
    (community) =>
      !!user?._id &&
      (community.members || []).some(
        (member) => String(member._id || member) === String(user._id),
      ),
  );

  // CLOSE MOBILE SIDEBAR WITH ESCAPE

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // NAVIGATION STYLING

  const linkClasses = ({ isActive }) =>
    `flex min-h-11 items-center gap-3 rounded-lg
    px-3 py-2 text-sm font-medium
    transition-colors duration-150
    ${collapsed ? "lg:justify-center lg:px-2" : ""}
    ${
      isActive
        ? "bg-campus-surface text-campus-primary"
        : "text-campus-muted hover:bg-campus-surface hover:text-campus-text"
    }`;

  const labelClasses = `
    min-w-0 truncate
    ${collapsed ? "lg:hidden" : ""}
  `;

  const sectionClasses = `
    px-3 text-[11px] font-semibold
    uppercase tracking-wider text-campus-muted
    ${collapsed ? "lg:hidden" : ""}
  `;

  return (
    <>
      {/* MOBILE OVERLAY */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed left-0 top-0 z-[60]
          flex h-dvh w-64 shrink-0 flex-col
          border-r border-campus-border
          bg-campus-bg
          transition-[width,transform,visibility]
          duration-200

          lg:sticky lg:top-14 lg:z-30
          lg:h-[calc(100dvh-56px)]
          lg:visible lg:translate-x-0

          ${collapsed ? "lg:w-16" : "lg:w-60"}

          ${isOpen ? "visible translate-x-0" : "invisible -translate-x-full"}
        `}
      >
        {/* MOBILE HEADER */}

        <div className="flex h-16 shrink-0 items-center justify-between border-b border-campus-border px-4 lg:hidden">
          <div className="flex items-center gap-2">
            <MessagesSquare size={24} className="text-campus-primary" />

            <span className="text-lg font-bold">campusbuzz</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="campus-icon-button"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Main navigation"
          className="min-h-0 flex-1 overflow-y-auto px-2 py-4"
        >
          {/* MAIN LINKS */}

          <div className="space-y-1">
            <NavLink
              to="/"
              end
              onClick={onClose}
              className={linkClasses}
              title="Home"
              aria-label="Home"
            >
              <House size={21} strokeWidth={1.8} />

              <span className={labelClasses}>Home</span>
            </NavLink>

            <NavLink
              to="/communities"
              end
              onClick={onClose}
              className={linkClasses}
              title="Explore communities"
              aria-label="Explore communities"
            >
              <Compass size={21} strokeWidth={1.8} />

              <span className={labelClasses}>Explore</span>
            </NavLink>
          </div>

          <div className="my-4 border-t border-campus-border" />

          {/* COMMUNITY SECTION */}

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className={`
              mb-2 flex w-full items-center
              justify-between px-3 py-2
              text-[11px] font-semibold uppercase
              tracking-wider text-campus-muted
              ${collapsed ? "lg:hidden" : ""}
            `}
          >
            Your communities
            <ChevronDown
              size={15}
              className={`transition-transform ${expanded ? "" : "-rotate-90"}`}
            />
          </button>

          <div
            className={`
              space-y-1
              ${expanded ? "" : collapsed ? "hidden lg:block" : "hidden"}
            `}
          >
            {/* COMMUNITY SKELETONS */}

            {loading ? (
              <>
                <div
                  className={`
                    px-2
                    ${collapsed ? "lg:hidden" : ""}
                  `}
                >
                  <SidebarSkeleton count={4} />
                </div>

                {collapsed && (
                  <div className="hidden flex-col items-center gap-4 py-2 lg:flex">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="size-8 rounded-full" />
                    ))}
                  </div>
                )}
              </>
            ) : error ? (
              <button
                type="button"
                onClick={() => setRetry((prev) => prev + 1)}
                className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs text-campus-muted hover:bg-campus-surface"
                title="Retry loading communities"
                aria-label="Retry loading communities"
              >
                <RefreshCw size={16} />

                <span className={labelClasses}>Try again</span>
              </button>
            ) : joinedCommunities.length === 0 ? (
              <p
                className={`
                  px-3 py-2 text-xs leading-relaxed
                  text-campus-muted
                  ${collapsed ? "lg:hidden" : ""}
                `}
              >
                Your joined communities will appear here.
              </p>
            ) : (
              joinedCommunities.map((community) => (
                <NavLink
                  key={community._id}
                  to={`/communities/${community._id}`}
                  onClick={onClose}
                  className={linkClasses}
                  title={community.name}
                  aria-label={community.name}
                >
                  <CommunityIcon community={community} size="sm" />

                  <span className={labelClasses}>{community.name}</span>
                </NavLink>
              ))
            )}

            {/* DISCOVER COMMUNITIES */}

            <NavLink
              to="/communities"
              onClick={onClose}
              title="Discover communities"
              aria-label="Discover communities"
              className={`
                flex min-h-11 items-center gap-3
                rounded-lg px-3 py-2 text-sm
                text-campus-muted
                hover:bg-campus-surface
                hover:text-campus-primary
                ${collapsed ? "lg:justify-center lg:px-2" : ""}
              `}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-campus-border">
                <Plus size={17} />
              </div>

              <span className={labelClasses}>Discover communities</span>
            </NavLink>
          </div>

          <div className="my-4 border-t border-campus-border" />

          {/* ACCOUNT SECTION */}

          <p className={`${sectionClasses} mb-2`}>Account</p>

          <div className="space-y-1">
            <NavLink
              to="/profile"
              onClick={onClose}
              className={linkClasses}
              title="Profile"
              aria-label="Profile"
            >
              <User size={21} strokeWidth={1.8} />

              <span className={labelClasses}>Profile</span>
            </NavLink>

            <NavLink
              to="/settings"
              onClick={onClose}
              className={linkClasses}
              title="Settings"
              aria-label="Settings"
            >
              <Settings size={21} strokeWidth={1.8} />

              <span className={labelClasses}>Settings</span>
            </NavLink>
          </div>
        </nav>

        {/* FOOTER */}

        <footer
          className={`
            shrink-0 border-t border-campus-border
            px-4 py-4 text-[11px] text-campus-muted
            ${collapsed ? "lg:hidden" : ""}
          `}
        >
          CampusBuzz © {new Date().getFullYear()}
        </footer>
      </aside>
    </>
  );
};

export default Sidebar;
