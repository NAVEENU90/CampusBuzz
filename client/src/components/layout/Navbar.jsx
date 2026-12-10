import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MessagesSquare,
  Search,
  Plus,
  ChevronDown,
  Menu,
  User,
  LogOut,
  Settings,
  LoaderCircle,
  X,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { searchCampusBuzz } from "../../services/searchService";
import toast from "react-hot-toast";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);

  const [results, setResults] = useState({
    posts: [],
    communities: [],
  });

  // GENERATE USER INITIALS

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  // SEARCH WITH DEBOUNCING

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2 || !showSearch) {
      setResults({ posts: [], communities: [] });
      setSearchLoading(false);
      setSearchError(false);
      return;
    }

    const controller = new AbortController();

    setSearchLoading(true);
    setSearchError(false);
    setResults({ posts: [], communities: [] });

    const timer = setTimeout(async () => {
      try {
        const data = await searchCampusBuzz(query, controller.signal);

        if (!controller.signal.aborted) {
          setResults({
            posts: data.posts || [],
            communities: data.communities || [],
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setSearchError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, showSearch]);

  // CLOSE DROPDOWNS WHEN CLICKING OUTSIDE

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }

      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
        setShowSearch(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // HANDLE SEARCH INPUT

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setShowSearch(true);
    setShowDropdown(false);
  };

  // CLEAR SEARCH

  const clearSearch = () => {
    setSearch("");
    setShowSearch(false);
    setResults({
      posts: [],
      communities: [],
    });
  };

  // HANDLE LOGOUT

  const handleLogout = () => {
    setShowDropdown(false);
    clearSearch();

    logout();

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };

  const hasResults = results.posts.length > 0 || results.communities.length > 0;

  return (
    <header className="sticky top-0 z-50 bg-campus-card border-b border-campus-border">
      <div className="h-18 px-4 lg:px-8 flex items-center justify-between gap-4">
        {/* LOGO AND MOBILE MENU */}

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-campus-bg"
          >
            <Menu size={24} />
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-campus-primary flex items-center justify-center">
              <MessagesSquare size={22} className="text-white" />
            </div>

            <h1 className="hidden sm:block text-xl font-bold tracking-tight">
              campus
              <span className="text-campus-primary">buzz.</span>
            </h1>
          </Link>
        </div>

        {/* SEARCH BAR */}

        <div
          ref={searchRef}
          className="hidden md:block flex-1 max-w-xl relative"
        >
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-campus-muted"
            />

            <input
              type="text"
              aria-label="Search CampusBuzz"
              aria-expanded={showSearch && search.trim().length >= 2}
              aria-controls="campus-search-results"
              value={search}
              onChange={handleSearchChange}
              onFocus={() => {
                setShowSearch(true);
                setShowDropdown(false);
              }}
              maxLength={100}
              autoComplete="off"
              placeholder="Search CampusBuzz..."
              className="w-full h-11 bg-campus-bg border border-campus-border rounded-full pl-12 pr-12 text-sm outline-none focus:border-campus-primary focus:ring-4 focus:ring-campus-primary/5 transition-all"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-campus-muted hover:text-campus-text"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* SEARCH RESULTS DROPDOWN */}

          {showSearch && search.trim().length >= 2 && (
            <div
              id="campus-search-results"
              className="absolute top-full left-0 right-0 mt-3 bg-campus-card border border-campus-border rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="max-h-105 overflow-y-auto p-3">
                {/* LOADING STATE */}

                {searchLoading ? (
                  <div className="flex items-center justify-center gap-3 py-8">
                    <LoaderCircle
                      size={21}
                      className="animate-spin text-campus-primary"
                    />

                    <span className="text-sm text-campus-muted">
                      Searching...
                    </span>
                  </div>
                ) : searchError ? (
                  /* ERROR STATE */

                  <div className="py-8 text-center">
                    <p className="text-sm text-red-400">
                      Search failed. Please try again.
                    </p>
                  </div>
                ) : !hasResults ? (
                  /* EMPTY STATE */

                  <div className="py-8 text-center">
                    <Search
                      size={30}
                      className="mx-auto text-campus-muted mb-3"
                    />

                    <p className="text-sm font-semibold">No results found</p>

                    <p className="text-xs text-campus-muted mt-2">
                      Try searching with a different keyword.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* COMMUNITY RESULTS */}

                    {results.communities.length > 0 && (
                      <div>
                        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-campus-muted">
                          Communities
                        </p>

                        {results.communities.map((community) => (
                          <Link
                            key={community._id}
                            to={`/communities/${community._id}`}
                            onClick={clearSearch}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-campus-bg transition-colors"
                          >
                            <div className="w-10 h-10 shrink-0 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
                              {community.icon ? (
                                <span className="text-xl">
                                  {community.icon}
                                </span>
                              ) : (
                                <MessagesSquare size={20} />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">
                                c/{community.name}
                              </p>

                              <p className="text-xs text-campus-muted mt-1">
                                {community.members?.length || 0} members
                              </p>
                            </div>

                            <ChevronRight
                              size={16}
                              className="text-campus-muted"
                            />
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* DIVIDER */}

                    {results.communities.length > 0 &&
                      results.posts.length > 0 && (
                        <div className="border-t border-campus-border my-3" />
                      )}

                    {/* POST RESULTS */}

                    {results.posts.length > 0 && (
                      <div>
                        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-campus-muted">
                          Posts
                        </p>

                        {results.posts.map((post) => (
                          <Link
                            key={post._id}
                            to={`/posts/${post._id}`}
                            onClick={clearSearch}
                            className="flex items-center gap-3 p-3 rounded-xl hover:bg-campus-bg transition-colors"
                          >
                            <div className="w-10 h-10 shrink-0 rounded-xl bg-campus-primary/10 text-campus-primary flex items-center justify-center">
                              <MessagesSquare size={20} />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold truncate">
                                {post.title}
                              </p>

                              <p className="text-xs text-campus-muted mt-1">
                                c/{post.community?.name || "Community"}
                              </p>
                            </div>

                            <ChevronRight
                              size={16}
                              className="text-campus-muted"
                            />
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SECTION */}

        <div className="flex items-center gap-2 sm:gap-4">
          {/* CREATE POST */}

          <Link
            to="/create-post"
            aria-label="Create post"
            className="flex items-center gap-2 bg-campus-primary hover:bg-campus-hover text-white px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={19} />

            <span className="hidden sm:block">Create Post</span>
          </Link>

          <div className="hidden sm:block h-8 w-px bg-campus-border" />

          {/* PROFILE DROPDOWN */}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={showDropdown}
              onClick={() => {
                setShowDropdown((prev) => !prev);
                setShowSearch(false);
              }}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-campus-bg transition-colors"
            >
              {/* USER AVATAR */}

              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || "Profile"}
                  className="w-10 h-10 rounded-full object-cover border border-campus-border"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-campus-primary/10 text-campus-primary flex items-center justify-center font-semibold text-sm">
                  {initials}
                </div>
              )}

              {/* USER DETAILS */}

              <div className="hidden xl:block text-left">
                <p className="text-sm font-semibold">{user?.name || "User"}</p>

                <p className="text-xs text-campus-muted">
                  {user?.role === "admin" ? "Admin" : "Student"}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden sm:block text-campus-muted transition-transform ${
                  showDropdown ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* ACCOUNT DROPDOWN */}

            {showDropdown && (
              <div className="absolute right-0 top-full mt-3 w-64 bg-campus-card border border-campus-border rounded-2xl shadow-xl p-2">
                {/* ACCOUNT INFORMATION */}

                <div className="px-3 py-3 border-b border-campus-border mb-2">
                  <p className="font-semibold text-sm">{user?.name}</p>

                  <p className="text-xs text-campus-muted mt-1">
                    @{user?.username}
                  </p>

                  <p className="text-xs text-campus-muted mt-1 truncate">
                    {user?.email}
                  </p>
                </div>

                {/* MY PROFILE */}

                <Link
                  to="/profile"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm hover:bg-campus-bg"
                >
                  <User size={18} />
                  My Profile
                </Link>

                {/* ACCOUNT SETTINGS */}

                <Link
                  to="/settings"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm hover:bg-campus-bg"
                >
                  <Settings size={18} />
                  Account Settings
                </Link>

                <div className="border-t border-campus-border my-2" />

                {/* LOGOUT */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 text-left"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
