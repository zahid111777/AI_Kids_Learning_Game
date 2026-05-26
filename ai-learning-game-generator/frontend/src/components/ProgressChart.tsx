"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DataPoint {
  label: string;
  accuracy: number;
}

interface ProgressChartProps {
  data: DataPoint[];
  title?: string;
}

export default function ProgressChart({ data, title = "Accuracy Trend" }: ProgressChartProps) {
  return (
    <div className="bg-white shadow-md rounded-2xl p-5">
      <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
      {data.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-8">No data yet. Play some games!</p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#9ca3af" unit="%" />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
              formatter={(value: number) => [`${value}%`, "Accuracy"]}
            />
            <Line
              type="monotone"
              dataKey="accuracy"
              stroke="#F97316"
              strokeWidth={3}
              dot={{ fill: "#F97316", r: 5 }}
              activeDot={{ r: 7, fill: "#7C3AED" }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
