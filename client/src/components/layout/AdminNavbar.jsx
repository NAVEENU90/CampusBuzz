import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Bell, ChevronDown, Settings, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

const AdminNavbar = ({ onMenuClick }) => {
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-campus-card border-b border-campus-border">
      <div className="h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* LEFT SECTION */}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open sidebar"
            className="lg:hidden p-2 rounded-lg hover:bg-campus-bg"
          >
            <Menu size={24} />
          </button>

          <div>
            <h1 className="font-bold text-lg">Admin Panel</h1>

            <p className="hidden sm:block text-xs text-campus-muted mt-1">
              CampusBuzz Management Console
            </p>
          </div>
        </div>

        {/* RIGHT SECTION */}

        <div className="flex items-center gap-3 sm:gap-5">
          {/* NOTIFICATIONS */}

          <button
            type="button"
            aria-label="Notifications"
            onClick={() => toast("No new notifications")}
            className="relative p-2.5 rounded-xl hover:bg-campus-bg text-campus-muted"
          >
            <Bell size={22} />
          </button>

          <div className="h-9 w-px bg-campus-border" />

          {/* ADMIN PROFILE */}

          <div className="relative">
            <button
              type="button"
              aria-expanded={showDropdown}
              onClick={() => setShowDropdown((prev) => !prev)}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-campus-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                AD
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold">Administrator</p>

                <p className="text-xs text-campus-muted">Admin</p>
              </div>

              <ChevronDown size={17} className="text-campus-muted" />
            </button>

            {/* DROPDOWN */}

            {showDropdown && (
              <div className="absolute right-0 top-14 w-56 bg-campus-card border border-campus-border rounded-xl shadow-lg p-2">
                <div className="flex items-center gap-2 px-3 py-3 text-sm text-campus-primary font-semibold border-b border-campus-border">
                  <ShieldCheck size={18} />
                  Administrator Account
                </div>

                <Link
                  to="/admin/settings"
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm hover:bg-campus-bg mt-1"
                >
                  <Settings size={18} />
                  Account Settings
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
