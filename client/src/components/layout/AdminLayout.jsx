import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

const AdminLayout = () => {
  const location = useLocation();

  // MOBILE SIDEBAR STATE

  const [mobileOpen, setMobileOpen] = useState(false);

  // DESKTOP SIDEBAR STATE

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("campusbuzz-admin-sidebar") === "collapsed";
  });

  // TOGGLE SIDEBAR

  const handleMenuClick = () => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    if (isDesktop) {
      setCollapsed((previous) => !previous);
    } else {
      setMobileOpen((previous) => !previous);
    }
  };

  // SAVE DESKTOP SIDEBAR PREFERENCE

  useEffect(() => {
    localStorage.setItem(
      "campusbuzz-admin-sidebar",
      collapsed ? "collapsed" : "expanded",
    );
  }, [collapsed]);

  // CLOSE MOBILE SIDEBAR ON NAVIGATION

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // PREVENT BACKGROUND SCROLLING

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // CLOSE MOBILE SIDEBAR ON ESCAPE

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  // HANDLE SCREEN RESIZE

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <div
      className="flex min-h-dvh items-start
        bg-campus-bg text-campus-text"
    >
      {/* ADMIN SIDEBAR */}

      <AdminSidebar
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        collapsed={collapsed}
      />

      {/* MAIN WORKSPACE */}

      <div className="min-w-0 flex-1">
        {/* ADMIN NAVBAR */}

        <AdminNavbar onMenuClick={handleMenuClick} collapsed={collapsed} />

        {/* PAGE CONTENT */}

        <main className="min-w-0 p-3 sm:p-5 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
