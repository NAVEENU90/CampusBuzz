import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import CommunityIcon from "../common/CommunityIcon";
import { Skeleton } from "../common/Skeleton";
import {
  MessagesSquare,
  Search,
  Plus,
  ChevronDown,
  ChevronRight,
  Menu,
  User,
  LogOut,
  Settings,
  SunMoon,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { searchCampusBuzz } from "../../services/searchService";
import ThemeToggle from "../common/ThemeToggle";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [results, setResults] = useState({
    posts: [],
    communities: [],
  });

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  // LIVE SEARCH

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setResults({ posts: [], communities: [] });
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    setSearchLoading(true);
    setSearchError("");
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
      } catch {
        if (!controller.signal.aborted) {
          setSearchError("Unable to search. Please try again.");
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
  }, [search]);

  // OUTSIDE CLICK AND KEYBOARD SHORTCUTS

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }

      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    };

    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();

        setShowDropdown(false);
        setShowSearch(true);

        inputRef.current?.focus();
      }

      if (event.key === "Escape") {
        setShowDropdown(false);
        setShowSearch(false);

        inputRef.current?.blur();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const clearSearch = () => {
    setSearch("");
    setShowSearch(false);
    setSearchError("");
    setResults({ posts: [], communities: [] });
  };

  const handleLogout = () => {
    setShowDropdown(false);

    logout();

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };

  const hasResults = results.posts.length > 0 || results.communities.length > 0;

  // REUSABLE AVATAR

  const renderAvatar = (size = "size-9") => (
    <div
      className={`${size} shrink-0 overflow-hidden rounded-full
        bg-campus-secondary text-campus-primary
        flex items-center justify-center font-semibold`}
    >
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user.name || "User avatar"}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );

  return (
    <header
      className="sticky top-0 z-50
        border-b border-campus-border bg-campus-card"
    >
      <div
        className="flex flex-wrap items-center
          justify-between gap-x-3 gap-y-2
          px-3 py-2 sm:px-5 md:flex-nowrap md:h-14 md:py-0"
      >
        {/* LOGO AND SIDEBAR TOGGLE */}

        <div className="order-1 flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Toggle navigation"
            title="Toggle navigation"
            onClick={onMenuClick}
            className="campus-icon-button"
          >
            <Menu size={22} strokeWidth={1.8} />
          </button>

          <Link to="/" className="flex items-center gap-2">
            <div
              className="flex size-9 items-center
                justify-center rounded-full
                bg-campus-primary text-campus-on-primary"
            >
              <MessagesSquare size={21} strokeWidth={2} />
            </div>

            <span
              className="text-xl font-bold
                tracking-tight text-campus-primary"
            >
              campusbuzz.
            </span>
          </Link>
        </div>

        {/* SEARCH BAR */}

        <div
          ref={searchRef}
          className="relative order-3 w-full
            md:order-2 md:mx-4 md:max-w-xl md:flex-1"
        >
          <div
            className="flex h-10 items-center gap-2
              rounded-full border border-transparent
              bg-campus-surface px-3
              focus-within:border-campus-primary"
          >
            <Search
              size={19}
              strokeWidth={1.8}
              className="shrink-0 text-campus-muted"
            />

            <input
              ref={inputRef}
              type="text"
              aria-label="Search CampusBuzz"
              placeholder="Search CampusBuzz"
              maxLength={100}
              autoComplete="off"
              value={search}
              onFocus={() => {
                setShowSearch(true);
                setShowDropdown(false);
              }}
              onChange={(event) => {
                setSearch(event.target.value);
                setShowSearch(true);
              }}
              className="min-w-0 flex-1 bg-transparent
                text-sm text-campus-text
                placeholder:text-campus-muted
                outline-none focus-visible:outline-none"
            />

            {search ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clearSearch}
                className="campus-icon-button p-1"
              >
                <X size={16} />
              </button>
            ) : (
              <kbd
                className="hidden shrink-0 rounded-md
                  border border-campus-border px-1.5 py-0.5
                  text-[10px] text-campus-muted lg:block"
              >
                Ctrl K
              </kbd>
            )}
          </div>

          {/* SEARCH RESULTS */}

          {showSearch && (
            <div
              className="absolute left-0 right-0 top-full
                mt-2 max-h-[65vh] overflow-y-auto
                rounded-xl border border-campus-border
                bg-campus-card p-2 shadow-lg
                animate-slide-up"
            >
              {search.trim().length < 2 ? (
                <div className="px-4 py-6 text-center">
                  <Search
                    size={24}
                    className="mx-auto mb-2 text-campus-muted"
                  />

                  <p className="font-medium">Find your next conversation</p>

                  <p className="mt-1 text-xs text-campus-muted">
                    Search posts and communities using at least 2 characters.
                  </p>
                </div>
              ) : searchLoading ? (
                <div role="status" aria-label="Searching" className="space-y-4 p-4">
                  <Skeleton className="h-3 w-24" />
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Skeleton className="size-9 shrink-0 rounded-full" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-2.5 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchError ? (
                <p className="p-4 text-center text-campus-danger">
                  {searchError}
                </p>
              ) : !hasResults ? (
                <div className="px-4 py-6 text-center">
                  <p className="font-medium">No results found</p>

                  <p className="mt-1 text-xs text-campus-muted">
                    Try a different search term.
                  </p>
                </div>
              ) : (
                <>
                  {/* COMMUNITIES */}

                  {results.communities.length > 0 && (
                    <div>
                      <p
                        className="px-3 py-2 text-xs
                          font-semibold text-campus-muted"
                      >
                        Communities
                      </p>

                      {results.communities.map((community) => (
                        <Link
                          key={community._id}
                          to={`/communities/${community._id}`}
                          onClick={clearSearch}
                          className="flex items-center gap-3
                            rounded-lg px-3 py-2.5
                            hover:bg-campus-surface"
                        >
                          <CommunityIcon community={community} size="md" />

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {community.name}
                            </p>

                            <p className="text-xs text-campus-muted">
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

                  {/* POSTS */}

                  {results.posts.length > 0 && (
                    <div
                      className={
                        results.communities.length > 0
                          ? "mt-2 border-t border-campus-border pt-2"
                          : ""
                      }
                    >
                      <p
                        className="px-3 py-2 text-xs
                          font-semibold text-campus-muted"
                      >
                        Posts
                      </p>

                      {results.posts.map((post) => (
                        <Link
                          key={post._id}
                          to={`/posts/${post._id}`}
                          onClick={clearSearch}
                          className="flex items-center gap-3
                            rounded-lg px-3 py-2.5
                            hover:bg-campus-surface"
                        >
                          <div
                            className="flex size-9 shrink-0
                              items-center justify-center
                              rounded-full bg-campus-surface"
                          >
                            <MessagesSquare
                              size={17}
                              className="text-campus-muted"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{post.title}</p>

                            <p className="truncate text-xs text-campus-muted">
                              {post.community?.name || "Community"}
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
          )}
        </div>

        {/* RIGHT SECTION */}

        <div
          className="order-2 flex shrink-0
            items-center gap-1 sm:gap-3 md:order-3"
        >
          {/* CREATE POST */}

          <Link
            to="/create-post"
            aria-label="Create post"
            title="Create post"
            className="flex items-center gap-1.5
              rounded-full px-2 py-2
              font-medium hover:bg-campus-surface
              sm:px-3"
          >
            <Plus size={23} strokeWidth={1.8} />

            <span className="hidden sm:block">Create</span>
          </Link>

          {/* PROFILE DROPDOWN */}

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={showDropdown}
              onClick={() => {
                setShowDropdown((prev) => !prev);
                setShowSearch(false);
              }}
              className="flex items-center gap-1
                rounded-full p-1 hover:bg-campus-surface"
            >
              {renderAvatar()}

              <ChevronDown
                size={15}
                className={`hidden text-campus-muted
                  transition-transform sm:block
                  ${showDropdown ? "rotate-180" : ""}`}
              />
            </button>

            {showDropdown && (
              <div
                className="absolute right-0 top-full z-50
                  mt-3 w-72 max-w-[calc(100vw-24px)]
                  rounded-xl border border-campus-border
                  bg-campus-card p-2 shadow-xl
                  animate-slide-up"
              >
                {/* USER INFORMATION */}

                <div className="flex items-center gap-3 px-3 py-3">
                  {renderAvatar("size-11")}

                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user?.name}</p>

                    <p className="truncate text-xs text-campus-muted">
                      @{user?.username}
                    </p>

                    <p className="truncate text-xs text-campus-muted">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="my-1 border-t border-campus-border" />

                {/* PROFILE */}

                <Link
                  to="/profile"
                  onClick={() => setShowDropdown(false)}
                  className="campus-nav-item"
                >
                  <User size={19} strokeWidth={1.8} />
                  View profile
                </Link>

                {/* SETTINGS */}

                <Link
                  to="/settings"
                  onClick={() => setShowDropdown(false)}
                  className="campus-nav-item"
                >
                  <Settings size={19} strokeWidth={1.8} />
                  Account settings
                </Link>

                <div className="my-2 border-t border-campus-border" />

                {/* APPEARANCE */}

                <div className="px-2 py-2">
                  <div className="mb-3 flex items-center gap-3 px-1">
                    <SunMoon size={19} strokeWidth={1.8} />

                    <span className="font-medium">Appearance</span>
                  </div>

                  <ThemeToggle />
                </div>

                <div className="my-2 border-t border-campus-border" />

                {/* LOGOUT */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3
                    rounded-lg px-3 py-2.5 text-left
                    text-campus-danger
                    hover:bg-campus-danger/10"
                >
                  <LogOut size={19} strokeWidth={1.8} />
                  Log out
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
