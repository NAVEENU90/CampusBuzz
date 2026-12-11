import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  FileText,
  MessagesSquare,
  MessageCircle,
  ShieldCheck,
  ShieldBan,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import { useAuth } from "../../context/AuthContext";

import { getDashboardStats, getAnalytics } from "../../services/adminService";

import StatCard from "../../components/admin/StatCard";

import ActivityChart from "../../components/admin/charts/ActivityChart";
import StudentGrowthChart from "../../components/admin/charts/StudentGrowthChart";
import StudentStatusChart from "../../components/admin/charts/StudentStatusChart";
import CommunityChart from "../../components/admin/charts/CommunityChart";

import RecentActivity from "../../components/admin/RecentActivity";

import { Card } from "../../components/ui/card";
import { Skeleton } from "../../components/common/Skeleton";

const Dashboard = () => {
  const { user } = useAuth();

  const reduceMotion = useReducedMotion();

  // DASHBOARD STATE

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const [days, setDays] = useState(7);

  const [statsLoading, setStatsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [lastUpdated, setLastUpdated] = useState(null);

  // FETCH DASHBOARD STATISTICS

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError("");

        const data = await getDashboardStats();

        if (!cancelled) {
          setStats(data);
        }
      } catch (error) {
        if (!cancelled) {
          setStatsError(
            error.response?.data?.message ||
              "Unable to load dashboard statistics.",
          );
        }
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  // FETCH ANALYTICS

  useEffect(() => {
    const controller = new AbortController();

    const fetchAnalytics = async () => {
      try {
        setAnalyticsLoading(true);
        setAnalyticsError("");

        const data = await getAnalytics(days, controller.signal);

        if (!controller.signal.aborted) {
          setAnalytics(data);
          setLastUpdated(new Date());
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setAnalyticsError(
            error.response?.data?.message ||
              "Unable to load dashboard analytics.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setAnalyticsLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      controller.abort();
    };
  }, [days, refreshKey]);

  // REFRESH DASHBOARD

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const isRefreshing = statsLoading || analyticsLoading;

  // PREPARE SPARKLINE DATA

  const getSparklineData = (key) => {
    if (analyticsLoading || analyticsError || analytics?.days !== days) {
      return [];
    }

    return (analytics?.activity || []).map((item) => ({
      date: item.date,
      value: item[key] || 0,
    }));
  };

  // STATISTIC CARDS

  const statCards = [
    {
      title: "Total students",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      color: "var(--chart-3)",
      data: getSparklineData("students"),
      description: `Registrations · last ${days} days`,
    },
    {
      title: "Total posts",
      value: stats?.totalPosts ?? 0,
      icon: FileText,
      color: "var(--chart-1)",
      data: getSparklineData("posts"),
      description: `New posts · last ${days} days`,
    },
    {
      title: "Communities",
      value: stats?.totalCommunities ?? 0,
      icon: MessagesSquare,
      color: "var(--chart-2)",
      data: getSparklineData("communities"),
      description: `New communities · last ${days} days`,
    },
    {
      title: "Total comments",
      value: stats?.totalComments ?? 0,
      icon: MessageCircle,
      color: "var(--chart-6)",
      data: getSparklineData("comments"),
      description: `New comments · last ${days} days`,
    },
    {
      title: "Unblocked students",
      value: stats?.activeUsers ?? 0,
      icon: ShieldCheck,
      color: "var(--chart-4)",
      description: "Accounts with platform access",
    },
    {
      title: "Blocked students",
      value: stats?.blockedUsers ?? 0,
      icon: ShieldBan,
      color: "var(--chart-5)",
      description: "Restricted student accounts",
    },
  ];

  // QUICK NAVIGATION

  const quickLinks = [
    {
      label: "Manage students",
      path: "/admin/students",
      icon: Users,
      color: "var(--chart-3)",
    },
    {
      label: "Manage posts",
      path: "/admin/posts",
      icon: FileText,
      color: "var(--chart-1)",
    },
    {
      label: "Manage communities",
      path: "/admin/communities",
      icon: MessagesSquare,
      color: "var(--chart-2)",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* PAGE HEADER */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
        }}
        className="flex flex-wrap items-center
          justify-between gap-4"
      >
        <div>
          <p className="mb-1 text-xs font-medium text-campus-muted">
            Admin workspace
          </p>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Overview
          </h1>

          <p className="mt-1.5 text-sm text-campus-muted">
            Welcome back, {user?.name?.split(" ")[0] || "Admin"}. Monitor your
            campus community.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {lastUpdated && (
            <span className="hidden text-xs text-campus-muted sm:block">
              Analytics updated{" "}
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="campus-button-secondary
              flex items-center gap-2
              disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                isRefreshing ? "animate-spin motion-reduce:animate-none" : ""
              }
            />

            <span>Refresh</span>
          </button>
        </div>
      </motion.div>

      {/* STATISTICS SECTION */}

      <section aria-label="Platform statistics">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Platform overview</h2>

          <span className="text-xs text-campus-muted">All-time totals</span>
        </div>

        {statsError ? (
          <Card key={index} className="min-h-[140px] space-y-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="size-8 rounded-lg" />
            </div>

            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-10 w-[75px]" />
            </div>

            <Skeleton className="h-3 w-28" />
          </Card>
        ) : (
          <div
            className="grid grid-cols-1 gap-3
  sm:grid-cols-2 md:grid-cols-3
  2xl:grid-cols-6"
          >
            {statsLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="space-y-4 p-5">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="size-10 rounded-xl" />
                    </div>

                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-12 w-full" />
                  </Card>
                ))
              : statCards.map((card, index) => (
                  <StatCard key={card.title} {...card} index={index} />
                ))}
          </div>
        )}
      </section>

      {/* ANALYTICS SECTION */}

      <section aria-label="Community analytics" className="space-y-4">
        <div
          className="flex flex-wrap items-center
          justify-between gap-2"
        >
          <h2 className="text-sm font-semibold">Community analytics</h2>

          <span className="text-xs text-campus-muted">
            Activity dates · IST
          </span>
        </div>

        {analyticsError ? (
          <Card
            className="flex min-h-64 flex-col
            items-center justify-center gap-3 p-6 text-center"
          >
            <AlertCircle size={30} className="text-campus-danger" />

            <h3 className="font-semibold">Analytics unavailable</h3>

            <p className="text-sm text-campus-muted">{analyticsError}</p>

            <button
              type="button"
              onClick={handleRefresh}
              className="campus-button-secondary"
            >
              Try again
            </button>
          </Card>
        ) : (
          <>
            {/* ACTIVITY AREA CHART */}

            <ActivityChart
              data={analytics?.activity || []}
              days={days}
              onDaysChange={setDays}
              loading={analyticsLoading}
            />

            {/* STUDENT ANALYTICS */}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <StudentGrowthChart
                data={analytics?.activity || []}
                loading={analyticsLoading}
              />

              <StudentStatusChart
                data={analytics?.studentStatus || []}
                loading={analyticsLoading}
              />
            </div>

            {/* COMMUNITY RANKING AND ACTIVITY */}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <CommunityChart
                data={analytics?.topCommunities || []}
                loading={analyticsLoading}
              />

              <RecentActivity
                data={analytics?.recentActivity || []}
                loading={analyticsLoading}
              />
            </div>
          </>
        )}
      </section>

      {/* QUICK MANAGEMENT LINKS */}

      <section aria-label="Quick management">
        <h2 className="mb-3 text-sm font-semibold">Quick management</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link key={item.path} to={item.path} className="group">
                <Card
                  className="flex items-center gap-3 p-4
                    transition-colors duration-200
                    hover:border-campus-primary/50"
                >
                  <div
                    className="flex size-10 shrink-0
                      items-center justify-center rounded-lg"
                    style={{
                      color: item.color,
                      backgroundColor: `color-mix(
                        in srgb,
                        ${item.color} 12%,
                        transparent
                      )`,
                    }}
                  >
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <span className="flex-1 text-sm font-medium">
                    {item.label}
                  </span>

                  <ArrowUpRight
                    size={17}
                    className="text-campus-muted
                      transition-colors
                      group-hover:text-campus-primary"
                  />
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FOOTER */}

      <footer
        className="border-t border-campus-border py-4
        text-center text-xs text-campus-muted"
      >
        CampusBuzz Administration · {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Dashboard;
