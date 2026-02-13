"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

interface FeatureImportanceProps {
  data: {
    feature: string
    importance: number
  }[]
}

export default function FeatureImportance({ data }: FeatureImportanceProps) {
  // Sort data by importance in descending order
  const sortedData = [...data].sort((a, b) => b.importance - a.importance)

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sortedData} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" />
          <YAxis dataKey="feature" type="category" tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value: number) => [`${(value * 100).toFixed(2)}%`, "Importance"]}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
          <Bar dataKey="importance" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
