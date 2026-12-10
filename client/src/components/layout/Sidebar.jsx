import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  House,
  Compass,
  MessagesSquare,
  GraduationCap,
  User,
  Settings,
  Plus,
  X,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getCommunities } from "../../services/communityService";

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // FETCH COMMUNITIES

  useEffect(() => {
    let cancelled = false;

    const fetchCommunities = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await getCommunities();

        if (!cancelled) {
          setCommunities(data);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (user?._id) {
      fetchCommunities();
    }

    window.addEventListener("communities:updated", fetchCommunities);

    return () => {
      cancelled = true;

      window.removeEventListener("communities:updated", fetchCommunities);
    };
  }, [user?._id, location.pathname]);

  // FILTER JOINED COMMUNITIES

  const joinedCommunities = communities.filter(
    (community) =>
      !!user?._id &&
      community.members?.some(
        (member) => String(member?._id || member) === String(user._id),
      ),
  );

  // MAIN NAVIGATION

  const navigation = [
    { name: "Home", icon: House, path: "/" },
    {
      name: "Explore",
      icon: Compass,
      path: "/communities",
    },
  ];

  // ACCOUNT NAVIGATION

  const account = [
    { name: "My Profile", icon: User, path: "/profile" },
    { name: "Settings", icon: Settings, path: "/settings" },
  ];

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-3 rounded-xl text-sm
    font-medium transition-colors duration-200 ${
      isActive
        ? "bg-campus-primary/10 text-campus-primary"
        : "text-campus-text hover:bg-campus-bg"
    }`;

  return (
    <>
      {/* MOBILE OVERLAY */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed top-0 left-0 z-60
          h-dvh w-64
          bg-campus-card border-r border-campus-border
          flex flex-col
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-18 lg:z-30
          lg:h-[calc(100dvh-72px)]
          lg:shrink-0 lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* MOBILE HEADER */}

        <div className="lg:hidden flex items-center justify-between p-5 border-b border-campus-border">
          <h2 className="text-lg font-bold">
            campus
            <span className="text-campus-primary">buzz.</span>
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="p-2 rounded-lg hover:bg-campus-bg"
          >
            <X size={22} />
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}

        <div className="flex-1 overflow-y-auto px-4 py-6">
          {/* MAIN NAVIGATION */}

          <div>
            <p className="px-3 mb-3 text-xs font-semibold tracking-wider text-campus-muted uppercase">
              Menu
            </p>

            <nav className="space-y-1">
              {navigation.map(({ name, icon: Icon, path }) => (
                <NavLink
                  key={path}
                  to={path}
                  end
                  onClick={onClose}
                  className={linkClasses}
                >
                  <Icon size={20} strokeWidth={1.8} />

                  <span>{name}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="my-6 border-t border-campus-border" />

          {/* JOINED COMMUNITIES */}

          <div>
            <div className="flex items-center justify-between px-3 mb-3">
              <p className="text-xs font-semibold tracking-wider text-campus-muted uppercase">
                Your Communities
              </p>

              <NavLink
                to="/communities"
                onClick={onClose}
                aria-label="Explore communities"
                className="p-1 rounded-md text-campus-muted hover:text-campus-primary hover:bg-campus-primary/5"
              >
                <Plus size={17} />
              </NavLink>
            </div>

            {loading ? (
              <div className="flex justify-center py-5">
                <LoaderCircle
                  size={20}
                  className="animate-spin text-campus-primary"
                />
              </div>
            ) : error ? (
              <p className="px-3 py-4 text-xs text-red-400">
                Unable to load communities.
              </p>
            ) : joinedCommunities.length > 0 ? (
              <nav className="space-y-1">
                {joinedCommunities.map((community) => (
                  <NavLink
                    key={community._id}
                    to={`/communities/${community._id}`}
                    onClick={onClose}
                    className={linkClasses}
                  >
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-campus-primary/10 text-campus-primary flex items-center justify-center">
                      {community.icon ? (
                        <span className="text-lg">{community.icon}</span>
                      ) : (
                        <MessagesSquare size={17} />
                      )}
                    </div>

                    <span className="truncate">{community.name}</span>
                  </NavLink>
                ))}
              </nav>
            ) : (
              <div className="px-3 py-4">
                <p className="text-xs text-campus-muted leading-relaxed">
                  You haven't joined any communities yet.
                </p>

                <NavLink
                  to="/communities"
                  onClick={onClose}
                  className="inline-block mt-3 text-xs font-semibold text-campus-primary hover:underline"
                >
                  Explore Communities
                </NavLink>
              </div>
            )}
          </div>

          <div className="my-6 border-t border-campus-border" />

          {/* ACCOUNT */}

          <div>
            <p className="px-3 mb-3 text-xs font-semibold tracking-wider text-campus-muted uppercase">
              Account
            </p>

            <nav className="space-y-1">
              {account.map(({ name, icon: Icon, path }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={onClose}
                  className={linkClasses}
                >
                  <Icon size={20} strokeWidth={1.8} />

                  <span>{name}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* BOTTOM SECTION */}

        <div className="p-4 border-t border-campus-border">
          <div className="bg-campus-bg rounded-2xl p-4">
            <div className="w-9 h-9 bg-campus-primary/10 rounded-xl flex items-center justify-center mb-3">
              <GraduationCap size={21} className="text-campus-primary" />
            </div>

            <h3 className="text-sm font-bold">Your campus. Your voice.</h3>

            <p className="text-xs text-campus-muted leading-relaxed mt-2">
              Be part of the conversation and make campus life more connected.
            </p>
          </div>

          <p className="text-xs text-campus-muted text-center mt-4">
            © {new Date().getFullYear()} CampusBuzz
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
