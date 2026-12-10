import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const ActivityChart = () => {
  const data = [
    { day: "Mon", posts: 24 },
    { day: "Tue", posts: 42 },
    { day: "Wed", posts: 35 },
    { day: "Thu", posts: 58 },
    { day: "Fri", posts: 46 },
    { day: "Sat", posts: 72 },
    { day: "Sun", posts: 60 },
  ];

  return (
    <section className="bg-campus-card border border-campus-border rounded-2xl p-5 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold">Weekly Activity</h2>

        <p className="text-sm text-campus-muted mt-1">
          Sample weekly post activity
        </p>
      </div>

      <div className="w-full h-72 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#2B2D38"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#9CA3AF",
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#9CA3AF",
              }}
              width={35}
            />

            <Tooltip
              cursor={{ fill: "#8B5CF610" }}
              contentStyle={{
                background: "#181A22",
                borderRadius: "12px",
                border: "1px solid #2B2D38",
              }}
              labelStyle={{ color: "#F1F1F5" }}
              itemStyle={{ color: "#C4B5FD" }}
            />

            <Bar
              dataKey="posts"
              name="Posts"
              fill="#8B5CF6"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default ActivityChart;
