"use client"

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { EEGData } from "@/lib/types"

interface CognitiveLoadComparisonProps {
  data: EEGData[]
}

export default function CognitiveLoadComparison({ data }: CognitiveLoadComparisonProps) {
  // Calculate cognitive load metrics by training level and task type
  const calculateCognitiveLoad = () => {
    // Group data by training level and task type
    const groupedData: Record<string, Record<string, { total: number; count: number }>> = {}

    data.forEach((item) => {
      const level = item.Training_Level
      const task = item.Task_Type

      if (!groupedData[level]) {
        groupedData[level] = {}
      }

      if (!groupedData[level][task]) {
        groupedData[level][task] = { total: 0, count: 0 }
      }

      // Use Beta/Alpha ratio as a proxy for cognitive load
      const cognitiveLoad = item.Beta_Power / (item.Alpha_Power || 1)

      groupedData[level][task].total += cognitiveLoad
      groupedData[level][task].count += 1
    })

    // Calculate averages and format for chart
    const chartData: any[] = []

    Object.entries(groupedData).forEach(([level, tasks]) => {
      const entry: any = { level }

      Object.entries(tasks).forEach(([task, { total, count }]) => {
        entry[task] = total / count
      })

      chartData.push(entry)
    })

    return chartData
  }

  const chartData = calculateCognitiveLoad()

  // Get unique task types for chart configuration
  const taskTypes = Array.from(new Set(data.map((item) => item.Task_Type)))

  // Generate colors for different task types
  const taskColors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#0088fe", "#00c49f"]

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="level" />
          <YAxis label={{ value: "Cognitive Load (β/α)", angle: -90, position: "insideLeft" }} />
          <Tooltip
            formatter={(value: number) => [value.toFixed(2), "Cognitive Load"]}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
          <Legend />
          {taskTypes.map((task, index) => (
            <Bar
              key={task}
              dataKey={task}
              name={task.replace("_", " ")}
              fill={taskColors[index % taskColors.length]}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
