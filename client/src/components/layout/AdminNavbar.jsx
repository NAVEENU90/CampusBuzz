import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

const pageTitles = {
  "/admin": "Overview",
  "/admin/dashboard": "Overview",
  "/admin/students": "Manage students",
  "/admin/posts": "Manage posts",
  "/admin/communities": "Manage communities",
  "/admin/settings": "Settings",
};

const AdminNavbar = ({ onMenuClick, collapsed = false }) => {
  const { user, logout } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const dropdownRef = useRef(null);

  const [showDropdown, setShowDropdown] = useState(false);
  const [imageError, setImageError] = useState(false);

  const pageTitle = pageTitles[location.pathname] || "Admin panel";

  const initials = (user?.name || "Admin")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  // CLOSE DROPDOWN ON OUTSIDE CLICK

  useEffect(() => {
    const handleClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setShowDropdown(false);
  }, [location.pathname]);

  useEffect(() => {
    setImageError(false);
  }, [user?.avatar]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header
      className="sticky top-0 z-40 flex h-16
        items-center justify-between gap-3
        border-b border-campus-border
        bg-campus-card px-3 sm:px-5 lg:px-6"
    >
      {/* LEFT SECTION */}

      <div className="flex min-w-0 items-center gap-3">
        {/* SIDEBAR TOGGLE */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
          className="campus-icon-button shrink-0"
        >
          <Menu size={21} className="lg:hidden" />

          {collapsed ? (
            <PanelLeftOpen size={21} className="hidden lg:block" />
          ) : (
            <PanelLeftClose size={21} className="hidden lg:block" />
          )}
        </button>

        <div className="hidden h-6 w-px bg-campus-border sm:block" />

        {/* PAGE TITLE */}

        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{pageTitle}</h1>

          <p className="hidden text-[11px] text-campus-muted sm:block">
            CampusBuzz Administration
          </p>
        </div>
      </div>

      {/* RIGHT SECTION */}

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* THEME SWITCHER */}

        <div className="hidden md:block">
          <ThemeToggle />
        </div>

        <div className="hidden h-7 w-px bg-campus-border md:block" />

        {/* PROFILE DROPDOWN */}

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            aria-label="Admin profile"
            aria-expanded={showDropdown}
            className="flex items-center gap-2
              rounded-lg p-1.5 transition-colors
              hover:bg-campus-surface"
          >
            {/* AVATAR */}

            <div
              className="flex size-9 shrink-0
                items-center justify-center overflow-hidden
                rounded-full bg-campus-primary
                text-xs font-semibold text-campus-on-primary"
            >
              {user?.avatar && !imageError ? (
                <img
                  src={user.avatar}
                  alt={user.name || "Admin"}
                  onError={() => setImageError(true)}
                  className="size-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-xs font-semibold">
                {user?.name || "Administrator"}
              </p>

              <p className="mt-0.5 text-[11px] text-campus-muted">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`text-campus-muted transition-transform
                ${showDropdown ? "rotate-180" : ""}`}
            />
          </button>

          {/* DROPDOWN CONTENT */}

          {showDropdown && (
            <div
              className="absolute right-0 top-full mt-2
                w-64 overflow-hidden rounded-xl
                border border-campus-border
                bg-campus-card shadow-lg"
            >
              {/* ACCOUNT DETAILS */}

              <div className="border-b border-campus-border p-4">
                <p className="truncate text-sm font-semibold">
                  {user?.name || "Administrator"}
                </p>

                <p className="mt-1 truncate text-xs text-campus-muted">
                  {user?.email}
                </p>

                <span
                  className="mt-2 inline-flex rounded-full
                    bg-campus-secondary px-2 py-1
                    text-[10px] font-semibold text-campus-primary"
                >
                  Administrator
                </span>
              </div>

              {/* MOBILE THEME SWITCHER */}

              <div className="border-b border-campus-border p-3 md:hidden">
                <p className="mb-2 text-xs text-campus-muted">Appearance</p>

                <ThemeToggle />
              </div>

              {/* ACCOUNT LINKS */}

              <div className="space-y-1 p-2">
                <Link
                  to="/admin/settings"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 rounded-lg
                    px-3 py-2.5 text-sm hover:bg-campus-surface"
                >
                  <Settings size={17} className="text-campus-muted" />
                  Settings
                </Link>

                <Link
                  to="/"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 rounded-lg
                    px-3 py-2.5 text-sm hover:bg-campus-surface"
                >
                  <ExternalLink size={17} className="text-campus-muted" />
                  Student view
                </Link>
              </div>

              {/* LOGOUT */}

              <div className="border-t border-campus-border p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3
                    rounded-lg px-3 py-2.5 text-sm
                    text-campus-danger hover:bg-campus-danger/10"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
