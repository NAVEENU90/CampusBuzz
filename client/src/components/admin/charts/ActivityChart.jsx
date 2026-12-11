import { useId } from "react";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "motion/react";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../../ui/card";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../ui/select";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "../../ui/chart";

import { Skeleton } from "../../common/Skeleton";

const chartConfig = {
  posts: {
    label: "Posts",
    color: "var(--chart-1)",
  },
  comments: {
    label: "Comments",
    color: "var(--chart-2)",
  },
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

const ActivityChart = ({
  data = [],
  days = 7,
  onDaysChange,
  loading = false,
}) => {
  const reduceMotion = useReducedMotion();

  const chartId = useId().replace(/:/g, "");

  const postsGradient = `${chartId}-posts`;
  const commentsGradient = `${chartId}-comments`;

  const totalPosts = data.reduce((sum, item) => sum + item.posts, 0);

  const totalComments = data.reduce((sum, item) => sum + item.comments, 0);

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
      }}
    >
      <Card className="h-full">
        {/* HEADER */}

        <CardHeader>
          <div
            className="flex flex-wrap items-start
            justify-between gap-3"
          >
            <div className="space-y-1">
              <CardTitle>Community activity</CardTitle>

              <CardDescription>Posts and comments over time</CardDescription>
            </div>

            <Select
              value={String(days)}
              onValueChange={(value) => onDaysChange(Number(value))}
            >
              <SelectTrigger
                aria-label="Select date range"
                className="w-[145px]"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent align="end">
                <SelectItem value="7">Last 7 days</SelectItem>

                <SelectItem value="30">Last 30 days</SelectItem>

                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {/* LOADING STATE */}

          {loading ? (
            <div className="space-y-5">
              <div className="flex gap-10">
                {[1, 2].map((item) => (
                  <div key={item} className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                ))}
              </div>

              <Skeleton className="h-[280px] w-full" />
            </div>
          ) : (
            <>
              {/* ANIMATED TOTALS */}

              <div className="mb-6 flex flex-wrap gap-10">
                <div>
                  <p className="text-xs text-campus-muted">Total posts</p>

                  <div
                    className="mt-1 text-3xl
                      font-semibold tabular-nums"
                    style={{ color: "var(--chart-1)" }}
                  >
                    <NumberFlow value={totalPosts} animated={!reduceMotion} />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-campus-muted">Total comments</p>

                  <div
                    className="mt-1 text-3xl
                      font-semibold tabular-nums"
                    style={{ color: "var(--chart-2)" }}
                  >
                    <NumberFlow
                      value={totalComments}
                      animated={!reduceMotion}
                    />
                  </div>
                </div>
              </div>

              {/* AREA CHART */}

              {data.length > 0 ? (
                <ChartContainer
                  config={chartConfig}
                  className="h-[280px] sm:h-[320px]"
                >
                  <AreaChart
                    accessibilityLayer
                    data={data}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id={postsGradient}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="var(--chart-1)"
                          stopOpacity={0.3}
                        />

                        <stop
                          offset="100%"
                          stopColor="var(--chart-1)"
                          stopOpacity={0.02}
                        />
                      </linearGradient>

                      <linearGradient
                        id={commentsGradient}
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="var(--chart-2)"
                          stopOpacity={0.3}
                        />

                        <stop
                          offset="100%"
                          stopColor="var(--chart-2)"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      vertical={false}
                      strokeDasharray="4 4"
                      stroke="var(--color-campus-border)"
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={formatDate}
                      axisLine={false}
                      tickLine={false}
                      tickMargin={12}
                      minTickGap={25}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tickMargin={8}
                      tick={{ fontSize: 11 }}
                    />

                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      labelFormatter={formatDate}
                      cursor={{
                        strokeDasharray: "4 4",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="comments"
                      stroke="var(--chart-2)"
                      fill={`url(#${commentsGradient})`}
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                      isAnimationActive={!reduceMotion}
                      animationDuration={1000}
                    />

                    <Area
                      type="monotone"
                      dataKey="posts"
                      stroke="var(--chart-1)"
                      fill={`url(#${postsGradient})`}
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5 }}
                      isAnimationActive={!reduceMotion}
                      animationDuration={1200}
                    />

                    <ChartLegend content={<ChartLegendContent />} />
                  </AreaChart>
                </ChartContainer>
              ) : (
                <div
                  className="flex h-[280px]
                  items-center justify-center
                  text-sm text-campus-muted"
                >
                  No activity data available.
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ActivityChart;
