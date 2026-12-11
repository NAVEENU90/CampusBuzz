import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "motion/react";
import { UserPlus } from "lucide-react";

import { LineChart, Line, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../../ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../ui/chart";

import { Skeleton } from "../../common/Skeleton";

const chartConfig = {
  students: {
    label: "New students",
    color: "var(--chart-3)",
  },
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

const StudentGrowthChart = ({ data = [], loading = false }) => {
  const reduceMotion = useReducedMotion();

  const totalStudents = data.reduce((sum, item) => sum + item.students, 0);

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : 0.1,
      }}
    >
      <Card className="h-full">
        {/* HEADER */}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Student growth</CardTitle>

              <CardDescription>New student registrations</CardDescription>
            </div>

            <div
              className="flex size-10 shrink-0
                items-center justify-center rounded-xl"
              style={{
                color: "var(--chart-3)",
                backgroundColor:
                  "color-mix(in srgb, var(--chart-3) 12%, transparent)",
              }}
            >
              <UserPlus size={21} strokeWidth={1.8} />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* LOADING STATE */}

          {loading ? (
            <div className="space-y-5">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-[250px] w-full" />
            </div>
          ) : (
            <>
              {/* ANIMATED TOTAL */}

              <div className="mb-5">
                <div
                  className="text-3xl font-semibold
                    tracking-tight tabular-nums"
                  style={{ color: "var(--chart-3)" }}
                >
                  <NumberFlow value={totalStudents} animated={!reduceMotion} />
                </div>

                <p className="mt-1 text-xs text-campus-muted">
                  New students in selected period
                </p>
              </div>

              {/* LINE CHART */}

              {data.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[250px]">
                  <LineChart
                    accessibilityLayer
                    data={data}
                    margin={{
                      top: 10,
                      right: 12,
                      left: -15,
                      bottom: 0,
                    }}
                  >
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
                      domain={[0, "auto"]}
                    />

                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      labelFormatter={formatDate}
                      cursor={{
                        strokeDasharray: "4 4",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="students"
                      stroke="var(--chart-3)"
                      strokeWidth={2.5}
                      dot={
                        data.length <= 7
                          ? {
                              r: 3,
                              fill: "var(--chart-3)",
                              stroke: "var(--color-campus-card)",
                              strokeWidth: 2,
                            }
                          : false
                      }
                      activeDot={{
                        r: 5,
                        strokeWidth: 2,
                        stroke: "var(--color-campus-card)",
                      }}
                      isAnimationActive={!reduceMotion}
                      animationDuration={1200}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <div
                  className="flex h-[250px]
                    items-center justify-center
                    text-sm text-campus-muted"
                >
                  No registration data available.
                </div>
              )}

              {/* CHART LEGEND */}

              {data.length > 0 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  <span
                    className="size-2.5 rounded-full"
                    style={{
                      backgroundColor: "var(--chart-3)",
                    }}
                  />

                  <span className="text-xs text-campus-muted">
                    New registrations
                  </span>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StudentGrowthChart;
