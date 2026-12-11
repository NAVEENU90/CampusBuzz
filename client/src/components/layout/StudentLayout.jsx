import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import RightSidebar from "./RightSidebar";

const StudentLayout = () => {
  const location = useLocation();

  // MOBILE SIDEBAR

  const [mobileOpen, setMobileOpen] = useState(false);

  // DESKTOP SIDEBAR

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("campusbuzz-sidebar") === "collapsed";
  });

  // TOGGLE SIDEBAR

  const handleMenuClick = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setCollapsed((prev) => !prev);
    } else {
      setMobileOpen((prev) => !prev);
    }
  };

  // SAVE SIDEBAR PREFERENCE

  useEffect(() => {
    localStorage.setItem(
      "campusbuzz-sidebar",
      collapsed ? "collapsed" : "expanded",
    );
  }, [collapsed]);

  // CLOSE MOBILE SIDEBAR AFTER NAVIGATION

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
    <div className="min-h-dvh bg-campus-bg text-campus-text">
      {/* NAVBAR */}

      <Navbar onMenuClick={handleMenuClick} />

      {/* APPLICATION BODY */}

      <div className="flex items-start">
        {/* LEFT SIDEBAR */}

        <Sidebar
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          collapsed={collapsed}
        />

        {/* CONTENT AREA */}

        <div className="min-w-0 flex-1 px-3 py-5 sm:px-5 lg:px-6">
          <div className="mx-auto flex w-full max-w-[1440px] items-start gap-6">
            {/* MAIN CONTENT */}

            <main className="min-w-0 flex-1">
              <Outlet />
            </main>

            {/* RIGHT SIDEBAR */}

            <div className="sticky top-19 hidden w-[300px] shrink-0 self-start xl:block">
              <RightSidebar />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLayout;
