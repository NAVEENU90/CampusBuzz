import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  MessagesSquare,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  ExternalLink,
  LogOut,
  X,
  ShieldCheck,
} from "lucide-react";
import confirmAction from "../../lib/confirmAction";
const AdminSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Students",
      path: "/admin/students",
      icon: Users,
    },
    {
      name: "Posts",
      path: "/admin/posts",
      icon: FileText,
    },
    {
      name: "Communities",
      path: "/admin/communities",
      icon: MessagesSquare,
    },
  ];

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-campus-primary text-white"
        : "text-white/70 hover:bg-white/10 hover:text-white"
    }`;

  const handleLogout = async () => {
    const confirmed = await confirmAction({
      title: "Logout?",
      text: "Do you want to leave the admin panel?",
      confirmText: "Yes, logout",
    });

    if (!confirmed) return;

    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* MOBILE OVERLAY */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed top-0 left-0 z-50 w-64 h-dvh bg-campus-secondary text-white flex flex-col transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* LOGO */}

        <div className="flex items-center justify-between px-5 h-20 border-b border-white/10">
          <Link
            to="/admin"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-campus-primary flex items-center justify-center">
              <MessagesSquare size={23} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              campusbuzz.
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden text-white/70"
          >
            <X size={22} />
          </button>
        </div>

        {/* ADMIN BADGE */}

        <div className="mx-4 mt-5 bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3">
          <ShieldCheck size={23} className="text-white/80" />

          <div>
            <p className="text-sm font-semibold">Administration</p>

            <p className="text-xs text-white/50 mt-1">Management Console</p>
          </div>
        </div>

        {/* NAVIGATION */}

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="text-xs font-semibold tracking-wider text-white/40 px-3 mb-3">
            MANAGEMENT
          </p>

          <nav className="space-y-1">
            {navigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/admin"}
                onClick={onClose}
                className={linkClasses}
              >
                <Icon size={20} />
                {name}
              </NavLink>
            ))}
          </nav>

          {/* ACCOUNT */}

          <p className="text-xs font-semibold tracking-wider text-white/40 px-3 mt-8 mb-3">
            ACCOUNT
          </p>

          <nav className="space-y-1">
            <NavLink
              to="/admin/settings"
              onClick={onClose}
              className={linkClasses}
            >
              <Settings size={20} />
              Settings
            </NavLink>

            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:bg-white/10 hover:text-white"
            >
              <ExternalLink size={20} />
              Student View
            </Link>
          </nav>
        </div>

        {/* LOGOUT */}

        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:bg-campus-primary hover:text-white transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>

          <p className="text-center text-xs text-white/30 mt-4">
            CampusBuzz © {new Date().getFullYear()}
          </p>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
