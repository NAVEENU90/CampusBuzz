import { useId } from "react";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "motion/react";

import { AreaChart, Area, ResponsiveContainer } from "recharts";

import { Card } from "../ui/card";

const StatCard = ({
  title,
  value = 0,
  icon: Icon,
  color = "var(--chart-1)",
  data = [],
  description = "All time",
  index = 0,
}) => {
  const reduceMotion = useReducedMotion();

  const gradientId = `sparkline-${useId().replace(/:/g, "")}`;

  return (
    <motion.div
      className="min-w-0"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        delay: reduceMotion ? 0 : index * 0.06,
      }}
    >
      <Card
        className="flex h-full min-h-[140px]
          flex-col justify-between gap-3 p-4
          transition-colors duration-200
          hover:border-campus-primary/30"
      >
        {/* TITLE AND ICON */}

        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-campus-muted">{title}</p>

          <div
            className="flex size-8 shrink-0
              items-center justify-center rounded-lg"
            style={{
              color,
              backgroundColor: `color-mix(
                in srgb,
                ${color} 12%,
                transparent
              )`,
            }}
          >
            {Icon && <Icon size={17} strokeWidth={1.8} />}
          </div>
        </div>

        {/* VALUE AND SPARKLINE */}

        <div className="flex items-center justify-between gap-2">
          <div
            className="text-2xl font-semibold
              tracking-tight tabular-nums"
          >
            <NumberFlow
              value={value}
              animated={!reduceMotion}
              format={{
                maximumFractionDigits: 0,
              }}
            />
          </div>

          {data.length > 1 && (
            <div className="h-10 w-[75px] shrink-0" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data}
                  margin={{
                    top: 3,
                    right: 0,
                    bottom: 0,
                    left: 0,
                  }}
                >
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity={0.25} />

                      <stop offset="100%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={1.7}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={!reduceMotion}
                    animationDuration={900}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* DESCRIPTION */}

        <p className="text-[11px] leading-relaxed text-campus-muted">
          {description}
        </p>
      </Card>
    </motion.div>
  );
};

export default StatCard;
