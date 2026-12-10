import { useState, useEffect } from "react";
import {
  Users,
  FileText,
  MessagesSquare,
  MessageCircle,
  UserCheck,
  UserX,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import { getDashboardStats } from "../../services/adminService";

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // FETCH DASHBOARD STATISTICS

  const fetchStats = async () => {
    try {
      setLoading(true);

      const data = await getDashboardStats();

      setStats(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load dashboard statistics",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // STAT CARDS

  const statCards = [
    {
      title: "Total Students",
      value: stats?.totalUsers,
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Total Posts",
      value: stats?.totalPosts,
      icon: FileText,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
    {
      title: "Total Communities",
      value: stats?.totalCommunities,
      icon: MessagesSquare,
      color: "text-campus-primary",
      background: "bg-campus-primary/10",
    },
    {
      title: "Total Comments",
      value: stats?.totalComments,
      icon: MessageCircle,
      color: "text-orange-400",
      background: "bg-orange-500/10",
    },
    {
      title: "Active Students",
      value: stats?.activeUsers,
      icon: UserCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Blocked Students",
      value: stats?.blockedUsers,
      icon: UserX,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  const activePercentage = stats?.totalUsers
    ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
    : 0;

  const blockedPercentage = stats?.totalUsers
    ? Math.round((stats.blockedUsers / stats.totalUsers) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>

          <p className="text-sm text-campus-muted mt-1">
            Monitor and manage your CampusBuzz platform.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 bg-campus-card border border-campus-border hover:border-campus-primary px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* WELCOME SECTION */}

      <section className="relative overflow-hidden bg-campus-card border border-campus-border rounded-2xl p-6 sm:p-8">
        <div className="absolute -top-16 -right-10 w-56 h-56 bg-campus-primary/5 rounded-full" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-campus-primary bg-campus-primary/10 px-3 py-1.5 rounded-full mb-4">
            <ShieldCheck size={16} />
            Administrator
          </div>

          <h2 className="text-2xl font-bold">
            Welcome back, {user?.name || "Admin"}!
          </h2>

          <p className="text-sm text-campus-muted mt-2">
            Here's an overview of your campus community.
          </p>
        </div>
      </section>

      {/* LOADING STATE */}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-9 h-9 border-4 border-campus-border border-t-campus-primary rounded-full animate-spin" />

          <p className="text-sm text-campus-muted mt-4">Loading dashboard...</p>
        </div>
      ) : !stats ? (
        /* ERROR STATE */

        <div className="bg-campus-card border border-campus-border rounded-2xl p-10 text-center">
          <h3 className="font-bold text-lg">Unable to load statistics</h3>

          <button
            onClick={fetchStats}
            className="mt-4 text-campus-primary font-semibold text-sm"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* STATISTICS GRID */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="bg-campus-card border border-campus-border rounded-2xl p-5 hover:border-campus-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-campus-muted font-medium">
                      {stat.title}
                    </p>

                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.background} ${stat.color}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3 className="text-3xl font-bold mt-4">
                    {stat.value.toLocaleString()}
                  </h3>
                </div>
              );
            })}
          </div>

          {/* STUDENT OVERVIEW */}

          <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-bold">Student Overview</h2>

            <p className="text-sm text-campus-muted mt-1">
              Account status across registered students.
            </p>

            <div className="space-y-6 mt-7">
              {/* ACTIVE STUDENTS */}

              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium">Active Students</span>

                  <span className="text-sm text-green-400 font-semibold">
                    {stats.activeUsers} ({activePercentage}%)
                  </span>
                </div>

                <div className="h-3 bg-campus-bg rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{
                      width: `${activePercentage}%`,
                    }}
                  />
                </div>
              </div>

              {/* BLOCKED STUDENTS */}

              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium">Blocked Students</span>

                  <span className="text-sm text-red-400 font-semibold">
                    {stats.blockedUsers} ({blockedPercentage}%)
                  </span>
                </div>

                <div className="h-3 bg-campus-bg rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full transition-all"
                    style={{
                      width: `${blockedPercentage}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
