"use client"

import { useState } from "react"
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { EEGData } from "@/lib/types"

interface AttentionAnalysisProps {
  data: EEGData[]
}

export default function AttentionAnalysis({ data }: AttentionAnalysisProps) {
  const [analysisType, setAnalysisType] = useState<string>("by-time")

  // Process data for attention over time analysis
  const processTimeData = () => {
    // Sort data by time
    const sortedData = [...data].sort((a, b) => a.Time - b.Time)

    // Group data into time bins
    const binSize = 10 // seconds
    const bins: Record<number, { high: number; medium: number; low: number; count: number }> = {}

    sortedData.forEach((item) => {
      const binIndex = Math.floor(item.Time / binSize)

      if (!bins[binIndex]) {
        bins[binIndex] = { high: 0, medium: 0, low: 0, count: 0 }
      }

      // Count attention levels
      if (item.Label.includes("High_Attention")) {
        bins[binIndex].high += 1
      } else if (item.Label.includes("Medium_Attention")) {
        bins[binIndex].medium += 1
      } else if (item.Label.includes("Low_Attention")) {
        bins[binIndex].low += 1
      }

      bins[binIndex].count += 1
    })

    // Convert to percentage and format for chart
    return Object.entries(bins).map(([binIndex, counts]) => {
      const timeStart = Number.parseInt(binIndex) * binSize
      const timeEnd = (Number.parseInt(binIndex) + 1) * binSize

      return {
        timeRange: `${timeStart}-${timeEnd}s`,
        highAttention: (counts.high / counts.count) * 100,
        mediumAttention: (counts.medium / counts.count) * 100,
        lowAttention: (counts.low / counts.count) * 100,
      }
    })
  }

  // Process data for attention by task type
  const processTaskData = () => {
    // Group data by task type
    const taskGroups: Record<string, { high: number; medium: number; low: number; count: number }> = {}

    data.forEach((item) => {
      const task = item.Task_Type

      if (!taskGroups[task]) {
        taskGroups[task] = { high: 0, medium: 0, low: 0, count: 0 }
      }

      // Count attention levels
      if (item.Label.includes("High_Attention")) {
        taskGroups[task].high += 1
      } else if (item.Label.includes("Medium_Attention")) {
        taskGroups[task].medium += 1
      } else if (item.Label.includes("Low_Attention")) {
        taskGroups[task].low += 1
      }

      taskGroups[task].count += 1
    })

    // Convert to percentage and format for chart
    return Object.entries(taskGroups).map(([task, counts]) => ({
      task: task.replace("_", " "),
      highAttention: (counts.high / counts.count) * 100,
      mediumAttention: (counts.medium / counts.count) * 100,
      lowAttention: (counts.low / counts.count) * 100,
    }))
  }

  const timeData = processTimeData()
  const taskData = processTaskData()

  return (
    <div className="space-y-4">
      <Tabs value={analysisType} onValueChange={setAnalysisType} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="by-time">Attention Over Time</TabsTrigger>
          <TabsTrigger value="by-task">Attention By Task</TabsTrigger>
        </TabsList>

        <TabsContent value="by-time" className="pt-4">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }} stackOffset="expand">
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="timeRange" />
                <YAxis tickFormatter={(value) => `${value}%`} />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(1)}%`, ""]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="highAttention"
                  name="High Attention"
                  stackId="1"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                />
                <Area
                  type="monotone"
                  dataKey="mediumAttention"
                  name="Medium Attention"
                  stackId="1"
                  stroke="#ffc658"
                  fill="#ffc658"
                />
                <Area
                  type="monotone"
                  dataKey="lowAttention"
                  name="Low Attention"
                  stackId="1"
                  stroke="#ff8042"
                  fill="#ff8042"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="by-task" className="pt-4">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={taskData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }} stackOffset="expand">
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="task" />
                <YAxis tickFormatter={(value) => `${value}%`} />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(1)}%`, ""]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="highAttention"
                  name="High Attention"
                  stackId="1"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                />
                <Area
                  type="monotone"
                  dataKey="mediumAttention"
                  name="Medium Attention"
                  stackId="1"
                  stroke="#ffc658"
                  fill="#ffc658"
                />
                <Area
                  type="monotone"
                  dataKey="lowAttention"
                  name="Low Attention"
                  stackId="1"
                  stroke="#ff8042"
                  fill="#ff8042"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
