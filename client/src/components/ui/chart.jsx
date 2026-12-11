import { createContext, useContext } from "react";

import { ResponsiveContainer, Tooltip, Legend } from "recharts";

import { cn } from "../../lib/utils";

const ChartContext = createContext(null);

export function useChart() {
  const context = useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within ChartContainer");
  }

  return context;
}

export function ChartContainer({ config = {}, children, className, ...props }) {
  const colors = Object.fromEntries(
    Object.entries(config)
      .filter(([, item]) => item.color)
      .map(([key, item]) => [`--color-${key}`, item.color]),
  );

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        {...props}
        style={{ ...props.style, ...colors }}
        className={cn(
          "h-[280px] w-full min-w-0 text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-campus-muted",
          "[&_.recharts-cartesian-grid_line]:stroke-campus-border",
          "[&_.recharts-tooltip-cursor]:stroke-campus-border",
          className,
        )}
      >
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = Tooltip;

export function ChartTooltipContent({
  active,
  payload,
  label,
  hideLabel = false,
  className,
}) {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        "min-w-36 rounded-lg border border-campus-border",
        "bg-campus-card px-3 py-2.5 shadow-lg",
        className,
      )}
    >
      {!hideLabel && label != null && (
        <p className="mb-2 text-xs font-semibold text-campus-text">{label}</p>
      )}

      <div className="space-y-2">
        {payload.map((item, index) => {
          const key = item.name || item.dataKey;
          const itemConfig = config[key] || config[item.dataKey];

          return (
            <div key={`${key}-${index}`} className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{
                  backgroundColor:
                    itemConfig?.color ||
                    item.color ||
                    item.payload?.fill ||
                    "var(--color-campus-primary)",
                }}
              />

              <span className="flex-1 text-xs text-campus-muted">
                {itemConfig?.label || key}
              </span>

              <span className="font-semibold tabular-nums text-campus-text">
                {typeof item.value === "number"
                  ? item.value.toLocaleString()
                  : item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const ChartLegend = Legend;

export function ChartLegendContent({ payload, className }) {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-4 pt-4",
        className,
      )}
    >
      {payload.map((item, index) => {
        const key = item.dataKey || item.value;
        const itemConfig = config[key];

        return (
          <div key={`${key}-${index}`} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{
                backgroundColor: itemConfig?.color || item.color,
              }}
            />

            <span className="text-xs text-campus-muted">
              {itemConfig?.label || item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
