"use client"

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts"
import type { EEGData } from "@/lib/types"

interface TrainingLevelComparisonProps {
  data: EEGData[]
}

export default function TrainingLevelComparison({ data }: TrainingLevelComparisonProps) {
  // Calculate average engagement index for each training level
  const calculateAverageEngagement = () => {
    const levelGroups: Record<string, { total: number; count: number }> = {}

    data.forEach((item) => {
      const level = item.Training_Level
      if (!levelGroups[level]) {
        levelGroups[level] = { total: 0, count: 0 }
      }

      levelGroups[level].total += item.Engagement_Index
      levelGroups[level].count += 1
    })

    return Object.entries(levelGroups).map(([level, { total, count }]) => ({
      level,
      engagement: total / count,
    }))
  }

  const chartData = calculateAverageEngagement()

  return (
    <div className="h-[200px] w-full">
      <BarChart width={500} height={200} data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="level" />
        <YAxis />
        <Tooltip
          formatter={(value: number) => [value.toFixed(2), "Engagement Index"]}
          contentStyle={{
            backgroundColor: "hsl(var(--background))",
            borderColor: "hsl(var(--border))",
          }}
        />
        <Bar dataKey="engagement" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </div>
  )
}
