import { motion, useReducedMotion } from "motion/react";

import {
  Activity,
  UserPlus,
  FileText,
  MessagesSquare,
  Clock3,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../ui/card";

import { Skeleton } from "../common/Skeleton";

const activityConfig = {
  student: {
    icon: UserPlus,
    label: "Registration",
    color: "var(--chart-3)",
  },

  post: {
    icon: FileText,
    label: "Post",
    color: "var(--chart-1)",
  },

  community: {
    icon: MessagesSquare,
    label: "Community",
    color: "var(--chart-2)",
  },
};

const formatTime = (date) => {
  const timestamp = new Date(date).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Unknown time";
  }

  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const RecentActivity = ({ data = [], loading = false }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : 0.25,
      }}
    >
      <Card className="h-full">
        {/* HEADER */}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Recent activity</CardTitle>

              <CardDescription>
                Latest updates across CampusBuzz
              </CardDescription>
            </div>

            <div
              className="flex size-10 shrink-0
                items-center justify-center rounded-xl"
              style={{
                color: "var(--chart-1)",
                backgroundColor:
                  "color-mix(in srgb, var(--chart-1) 12%, transparent)",
              }}
            >
              <Activity size={21} strokeWidth={1.8} />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* LOADING STATE */}

          {loading ? (
            <div className="divide-y divide-campus-border">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 py-4">
                  <Skeleton className="size-10 shrink-0 rounded-xl" />

                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>

                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          ) : data.length > 0 ? (
            /* ACTIVITY FEED */

            <div className="divide-y divide-campus-border">
              {data.map((item, index) => {
                const config = activityConfig[item.type] || {
                  icon: Activity,
                  label: "Activity",
                  color: "var(--chart-6)",
                };

                const Icon = config.icon;

                return (
                  <motion.div
                    key={item.id}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.3,
                      delay: reduceMotion ? 0 : index * 0.06,
                    }}
                    className="flex items-start gap-3
                      rounded-lg px-2 py-4
                      transition-colors
                      hover:bg-campus-surface/50"
                  >
                    {/* ACTIVITY ICON */}

                    <div
                      className="flex size-10 shrink-0
                        items-center justify-center rounded-xl"
                      style={{
                        color: config.color,
                        backgroundColor: `color-mix(
                          in srgb,
                          ${config.color} 12%,
                          transparent
                        )`,
                      }}
                    >
                      <Icon size={20} strokeWidth={1.8} />
                    </div>

                    {/* ACTIVITY DETAILS */}

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium">
                        {item.title}
                      </p>

                      <p className="mt-1 truncate text-xs text-campus-muted">
                        {item.description}
                      </p>

                      <p
                        className="mt-1 text-[11px] sm:hidden"
                        style={{ color: config.color }}
                      >
                        {config.label}
                      </p>
                    </div>

                    {/* TIMESTAMP */}

                    <div className="shrink-0 text-right">
                      <p className="text-xs text-campus-muted">
                        {formatTime(item.createdAt)}
                      </p>

                      <p
                        className="mt-1 hidden text-[11px]
                          font-medium sm:block"
                        style={{ color: config.color }}
                      >
                        {config.label}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* EMPTY STATE */

            <div
              className="flex min-h-64 flex-col
                items-center justify-center text-center"
            >
              <div
                className="mb-3 flex size-12
                  items-center justify-center
                  rounded-full bg-campus-surface"
              >
                <Clock3 size={24} className="text-campus-muted" />
              </div>

              <p className="text-sm font-medium">No recent activity</p>

              <p className="mt-1 text-xs text-campus-muted">
                New campus activity will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RecentActivity;
