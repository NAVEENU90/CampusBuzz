import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  FileText,
  MessagesSquare,
  Settings,
  ExternalLink,
  LogOut,
  X,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const managementLinks = [
  {
    label: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Students",
    path: "/admin/students",
    icon: Users,
  },
  {
    label: "Posts",
    path: "/admin/posts",
    icon: FileText,
  },
  {
    label: "Communities",
    path: "/admin/communities",
    icon: MessagesSquare,
  },
];

const accountLinks = [
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
  },
  {
    label: "Student view",
    path: "/",
    icon: ExternalLink,
    end: true,
  },
];

const AdminSidebar = ({
  isOpen = false,
  onClose = () => {},
  collapsed = false,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderLink = (item) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        onClick={onClose}
        title={collapsed ? item.label : undefined}
        aria-label={item.label}
        className={({ isActive }) =>
          `flex min-h-10 items-center gap-3
          rounded-lg px-3 py-2.5
          text-sm font-medium
          transition-colors duration-200
          ${
            isActive
              ? "bg-campus-secondary text-campus-primary"
              : "text-campus-muted hover:bg-campus-surface hover:text-campus-text"
          }
          ${collapsed ? "lg:justify-center lg:px-2" : ""}`
        }
      >
        <Icon size={19} strokeWidth={1.8} className="shrink-0" />

        <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>
          {item.label}
        </span>
      </NavLink>
    );
  };

  return (
    <>
      {/* MOBILE OVERLAY */}

      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-50
            bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-[60]
          flex h-dvh w-64 shrink-0 flex-col
          border-r border-campus-border
          bg-campus-card text-campus-text
          transition-[width,transform,visibility]
          duration-200 motion-reduce:transition-none

          lg:sticky lg:top-0 lg:z-30
          lg:visible lg:translate-x-0

          ${isOpen ? "visible translate-x-0" : "invisible -translate-x-full"}

          ${collapsed ? "lg:w-16" : "lg:w-60"}
        `}
      >
        {/* BRAND */}

        <div
          className={`flex h-16 shrink-0
            items-center gap-3 border-b
            border-campus-border px-4
            ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
        >
          <div
            className="flex size-9 shrink-0
              items-center justify-center
              rounded-xl bg-campus-primary
              text-campus-on-primary"
          >
            <MessagesSquare size={21} />
          </div>

          <span
            className={`flex-1 text-lg
              font-bold tracking-tight
              ${collapsed ? "lg:hidden" : ""}`}
          >
            campusbuzz.
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="campus-icon-button lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* SCROLLABLE NAVIGATION */}

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
          {/* ADMIN WORKSPACE */}

          <div
            className={`mb-6 flex items-center gap-3
              rounded-lg bg-campus-surface p-3
              ${collapsed ? "lg:justify-center lg:p-2" : ""}`}
            title="Administration"
          >
            <ShieldCheck size={21} className="shrink-0 text-campus-primary" />

            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="text-sm font-semibold">Administration</p>

              <p className="mt-0.5 text-[11px] text-campus-muted">
                Management workspace
              </p>
            </div>
          </div>

          {/* MANAGEMENT LINKS */}

          <nav aria-label="Admin management">
            <p
              className={`mb-2 px-3 text-[10px]
                font-semibold uppercase
                tracking-wider text-campus-muted
                ${collapsed ? "lg:hidden" : ""}`}
            >
              Management
            </p>

            <div className="space-y-1">{managementLinks.map(renderLink)}</div>
          </nav>

          <div className="my-5 border-t border-campus-border" />

          {/* ACCOUNT LINKS */}

          <nav aria-label="Admin account">
            <p
              className={`mb-2 px-3 text-[10px]
                font-semibold uppercase
                tracking-wider text-campus-muted
                ${collapsed ? "lg:hidden" : ""}`}
            >
              Account
            </p>

            <div className="space-y-1">{accountLinks.map(renderLink)}</div>
          </nav>
        </div>

        {/* SIDEBAR FOOTER */}

        <div className="shrink-0 border-t border-campus-border p-3">
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            title={collapsed ? "Logout" : undefined}
            className={`flex w-full items-center gap-3
              rounded-lg px-3 py-2.5
              text-sm font-medium text-campus-danger
              transition-colors hover:bg-campus-danger/10
              ${collapsed ? "lg:justify-center lg:px-2" : ""}`}
          >
            <LogOut size={19} strokeWidth={1.8} className="shrink-0" />

            <span className={collapsed ? "lg:hidden" : ""}>Logout</span>
          </button>

          <p
            className={`mt-3 text-center
              text-[10px] text-campus-muted
              ${collapsed ? "lg:hidden" : ""}`}
          >
            CampusBuzz © {new Date().getFullYear()}
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
