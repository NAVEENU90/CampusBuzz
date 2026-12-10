import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import RightSidebar from "./RightSidebar";

const StudentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-campus-bg">

      {/* Navbar */}

      <Navbar
        onMenuClick={() => setSidebarOpen(true)}
      />

      <div className="flex items-start">

        {/* Left Sidebar */}

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content Area */}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">

          <div className="max-w-7xl mx-auto flex items-start gap-6">

            {/* Dynamic Page Content */}

            <div className="flex-1 min-w-0">

              <Outlet />

            </div>

            {/* Right Sidebar */}

            <RightSidebar />

          </div>

        </main>

      </div>

    </div>
  );
};

export default StudentLayout;