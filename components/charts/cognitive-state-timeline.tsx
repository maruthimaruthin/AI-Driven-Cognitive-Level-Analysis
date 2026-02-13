"use client"

import { useMemo } from "react"
import { Line, LineChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis, ResponsiveContainer } from "recharts"
import type { EEGData } from "@/lib/types"

interface CognitiveStateTimelineProps {
  data: EEGData[]
}

export default function CognitiveStateTimeline({ data }: CognitiveStateTimelineProps) {
  const { timelineData, stateTicks } = useMemo(() => {
    if (!data || data.length === 0) {
      return { timelineData: [], stateTicks: [] as { value: number; label: string }[] }
    }

    const sorted = [...data]
      .filter((item) => typeof item.Time === "number")
      .sort((a, b) => (a.Time || 0) - (b.Time || 0))

    const uniqueStates = Array.from(new Set(sorted.map((item) => item.Label || "Unknown")))
    const stateMap = uniqueStates.reduce<Record<string, number>>((acc, state, index) => {
      acc[state] = index + 1
      return acc
    }, {})

    const rows = sorted.map((item, index) => ({
      time: typeof item.Time === "number" ? item.Time : index,
      stateValue: stateMap[item.Label || "Unknown"],
      stateName: item.Label || "Unknown",
      alpha: item.Alpha_Power ?? 0,
      beta: item.Beta_Power ?? 0,
      engagement: item.Engagement_Index ?? 0,
    }))

    const ticks = uniqueStates.map((state) => ({
      value: stateMap[state],
      label: state,
    }))

    return { timelineData: rows, stateTicks: ticks }
  }, [data])

  if (timelineData.length < 2) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm text-center">
        Not enough data points to render a timeline. Try selecting “All Subjects” or uploading a richer dataset.
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={timelineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            type="number"
            label={{ value: "Time (s)", position: "insideBottom", offset: -5 }}
            domain={["dataMin", "dataMax"]}
          />
          <YAxis
            yAxisId="left"
            type="number"
            tickFormatter={(value) => stateTicks.find((tick) => tick.value === value)?.label || value.toString()}
            ticks={stateTicks.map((tick) => tick.value)}
            label={{ value: "Cognitive State", angle: -90, position: "insideLeft" }}
            domain={[0, stateTicks.length + 1]}
            allowDecimals={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            label={{ value: "Power / Engagement", angle: 90, position: "insideRight" }}
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === "stateValue") {
                const label = stateTicks.find((tick) => tick.value === value)?.label
                return [label ?? value, "Cognitive State"]
              }
              return [
                typeof value === "number" ? value.toFixed(2) : value,
                name.charAt(0).toUpperCase() + name.slice(1),
              ]
            }}
            labelFormatter={(label) => `Time: ${Number(label).toFixed(2)}s`}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="stepAfter"
            dataKey="stateValue"
            name="Cognitive State"
            stroke="#8884d8"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
          <Line yAxisId="right" type="monotone" dataKey="alpha" name="Alpha Power" stroke="#82ca9d" dot={false} />
          <Line yAxisId="right" type="monotone" dataKey="beta" name="Beta Power" stroke="#ffc658" dot={false} />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="engagement"
            name="Engagement Index"
            stroke="#ff7300"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
