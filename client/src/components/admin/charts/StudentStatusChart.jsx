import { useState } from "react";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";

import { PieChart, Pie, Cell } from "recharts";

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
  Unblocked: {
    label: "Unblocked",
    color: "var(--chart-4)",
  },
  Blocked: {
    label: "Blocked",
    color: "var(--chart-5)",
  },
};

const StudentStatusChart = ({ data = [], loading = false }) => {
  const reduceMotion = useReducedMotion();

  const [selected, setSelected] = useState(null);

  const chartData = [
    {
      name: "Unblocked",
      value: data.find((item) => item.name === "Unblocked")?.value || 0,
      fill: "var(--chart-4)",
    },
    {
      name: "Blocked",
      value: data.find((item) => item.name === "Blocked")?.value || 0,
      fill: "var(--chart-5)",
    },
  ];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  const selectedItem = chartData.find((item) => item.name === selected);

  const displayValue = selectedItem?.value ?? total;

  const displayLabel = selectedItem?.name || "Total students";

  const getPercentage = (value) => (total > 0 ? (value / total) * 100 : 0);

  const toggleSelection = (name) => {
    setSelected((previous) => (previous === name ? null : name));
  };

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion ? 0 : 0.15,
      }}
    >
      <Card className="h-full">
        {/* HEADER */}

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle>Student status</CardTitle>

              <CardDescription>Account status distribution</CardDescription>
            </div>

            <div
              className="flex size-10 shrink-0
                items-center justify-center rounded-xl"
              style={{
                color: "var(--chart-4)",
                backgroundColor:
                  "color-mix(in srgb, var(--chart-4) 12%, transparent)",
              }}
            >
              <ShieldCheck size={21} strokeWidth={1.8} />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-5">
              <Skeleton className="mx-auto size-48 rounded-full" />

              {[1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-2 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* DONUT CHART */}

              <div className="relative">
                {total > 0 ? (
                  <ChartContainer
                    config={chartConfig}
                    className="mx-auto h-[250px] max-w-[300px]"
                  >
                    <PieChart accessibilityLayer>
                      <ChartTooltip
                        content={<ChartTooltipContent hideLabel />}
                      />

                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="65%"
                        outerRadius="88%"
                        paddingAngle={
                          chartData.every((item) => item.value > 0) ? 4 : 0
                        }
                        cornerRadius={6}
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                        isAnimationActive={!reduceMotion}
                        animationDuration={1100}
                        onClick={(item) => toggleSelection(item.name)}
                      >
                        {chartData.map((item) => (
                          <Cell
                            key={item.name}
                            fill={item.fill}
                            opacity={
                              selected && selected !== item.name ? 0.2 : 1
                            }
                            className="cursor-pointer
                              transition-opacity duration-200"
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                ) : (
                  <div className="flex h-[250px] items-center justify-center">
                    <div
                      className="size-48 rounded-full
                        border-[24px] border-campus-surface"
                    />
                  </div>
                )}

                {/* CENTER COUNTER */}

                <div
                  className="pointer-events-none absolute
                    inset-0 flex flex-col items-center
                    justify-center"
                >
                  <div
                    className="text-3xl font-semibold
                      tracking-tight tabular-nums"
                  >
                    <NumberFlow value={displayValue} animated={!reduceMotion} />
                  </div>

                  <p className="mt-1 text-xs text-campus-muted">
                    {displayLabel}
                  </p>
                </div>
              </div>

              {/* STATUS BREAKDOWN */}

              <div className="mt-3 space-y-4">
                {chartData.map((item) => {
                  const percentage = getPercentage(item.value);

                  return (
                    <button
                      key={item.name}
                      type="button"
                      aria-pressed={selected === item.name}
                      onClick={() => toggleSelection(item.name)}
                      className={`w-full rounded-lg p-2
                        text-left transition-colors
                        hover:bg-campus-surface
                        ${selected === item.name ? "bg-campus-surface" : ""}`}
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: item.fill,
                          }}
                        />

                        <span className="flex-1 text-sm text-campus-muted">
                          {item.name}
                        </span>

                        <span className="text-sm font-semibold tabular-nums">
                          <NumberFlow
                            value={item.value}
                            animated={!reduceMotion}
                          />
                        </span>

                        <span
                          className="w-12 text-right
                            text-xs tabular-nums
                            text-campus-muted"
                        >
                          {percentage.toFixed(1)}%
                        </span>
                      </div>

                      {/* ANIMATED PROGRESS BAR */}

                      <div
                        className="h-1.5 overflow-hidden
                          rounded-full bg-campus-surface"
                      >
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: item.fill,
                          }}
                          initial={{
                            width: reduceMotion ? `${percentage}%` : 0,
                          }}
                          animate={{
                            width: `${percentage}%`,
                          }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.8,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StudentStatusChart;
