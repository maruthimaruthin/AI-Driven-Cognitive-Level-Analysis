"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { EEGData } from "@/lib/types"

interface CognitiveStateDistributionProps {
  data: EEGData[]
}

export default function CognitiveStateDistribution({ data }: CognitiveStateDistributionProps) {
  // Count occurrences of each cognitive state
  const countStates = () => {
    const stateCounts: Record<string, number> = {}

    data.forEach((item) => {
      const state = item.Label
      stateCounts[state] = (stateCounts[state] || 0) + 1
    })

    return Object.entries(stateCounts).map(([name, value]) => ({ name, value }))
  }

  const chartData = countStates()

  // Colors for different cognitive states
  const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088fe"]

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
            labelLine={false}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [`${value} samples`, "Count"]}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
