import { Link } from "react-router-dom";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "motion/react";

import { Trophy, ArrowUpRight, Users } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "../../ui/card";

import CommunityIcon from "../../common/CommunityIcon";
import { Skeleton } from "../../common/Skeleton";

const chartColors = [
  "var(--chart-3)",
  "var(--chart-1)",
  "var(--chart-6)",
  "var(--chart-4)",
  "var(--chart-2)",
];

const CommunityChart = ({ data = [], loading = false }) => {
  const reduceMotion = useReducedMotion();

  const communities = [...data]
    .sort((a, b) => b.memberCount - a.memberCount)
    .slice(0, 5);

  const maxMembers = Math.max(
    ...communities.map((item) => item.memberCount),
    1,
  );

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : 0.2,
      }}
    >
      <Card className="flex h-full flex-col">
        {/* HEADER */}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Top communities</CardTitle>

              <CardDescription>Ranked by total members</CardDescription>
            </div>

            <div
              className="flex size-10 shrink-0
                items-center justify-center rounded-xl"
              style={{
                color: "var(--chart-6)",
                backgroundColor:
                  "color-mix(in srgb, var(--chart-6) 12%, transparent)",
              }}
            >
              <Trophy size={21} strokeWidth={1.8} />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1">
          {/* LOADING STATE */}

          {loading ? (
            <div className="space-y-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-4 w-4" />

                  <Skeleton className="size-10 shrink-0 rounded-full" />

                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-2.5 w-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : communities.length > 0 ? (
            /* COMMUNITY RANKINGS */

            <div className="space-y-3">
              {communities.map((community, index) => {
                const color = chartColors[index];

                const percentage = (community.memberCount / maxMembers) * 100;

                return (
                  <motion.div
                    key={community._id}
                    initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.3,
                      delay: reduceMotion ? 0 : index * 0.08,
                    }}
                    className="group flex items-center gap-3
                      rounded-lg px-2 py-3
                      transition-colors hover:bg-campus-surface/50"
                  >
                    {/* RANK */}

                    <span
                      className="w-5 shrink-0 text-xs
                        font-medium tabular-nums
                        text-campus-muted"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* COMMUNITY ICON */}

                    <CommunityIcon community={community} size="md" />

                    <div className="min-w-0 flex-1">
                      {/* NAME AND COUNT */}

                      <div className="mb-2 flex items-center justify-between gap-3">
                        <Link
                          to={`/communities/${community._id}`}
                          className="truncate text-sm
                            font-medium hover:text-campus-primary"
                        >
                          {community.name}
                        </Link>

                        <div
                          className="flex shrink-0 items-center
                            gap-1.5 text-sm font-semibold
                            tabular-nums"
                          title={`${community.memberCount} members`}
                        >
                          <Users size={14} className="text-campus-muted" />

                          <NumberFlow
                            value={community.memberCount}
                            animated={!reduceMotion}
                          />
                        </div>
                      </div>

                      {/* ANIMATED HORIZONTAL BAR */}

                      <div
                        role="meter"
                        aria-label={`${community.name} membership`}
                        aria-valuemin={0}
                        aria-valuemax={maxMembers}
                        aria-valuenow={community.memberCount}
                        className="h-2.5 overflow-hidden
                          rounded-full bg-campus-surface"
                        title={`${community.memberCount} members`}
                      >
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: color,
                          }}
                          initial={{
                            width: reduceMotion ? `${percentage}%` : 0,
                          }}
                          animate={{
                            width: `${percentage}%`,
                          }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.9,
                            delay: reduceMotion ? 0 : index * 0.1,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* EMPTY STATE */

            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div
                className="mb-3 flex size-12
                  items-center justify-center
                  rounded-full bg-campus-surface"
              >
                <Users size={24} className="text-campus-muted" />
              </div>

              <p className="text-sm font-medium">No communities yet</p>

              <p className="mt-1 text-xs text-campus-muted">
                Community rankings will appear here.
              </p>
            </div>
          )}
        </CardContent>

        {/* FOOTER */}

        <CardFooter className="justify-between gap-3">
          <p className="text-xs text-campus-muted">Top 5 by membership</p>

          <Link
            to="/admin/communities"
            className="flex shrink-0 items-center gap-1
              text-xs font-semibold text-campus-primary
              hover:underline"
          >
            View all
            <ArrowUpRight size={15} />
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default CommunityChart;
