"use client"

import { Line, LineChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface TrainingProgressChartProps {
  data: {
    level: string
    engagement: number
    attention: number
    cognitive_load: number
    learning_efficiency: number
  }[]
}

export default function TrainingProgressChart({ data }: TrainingProgressChartProps) {
  // Ensure we have data for all training levels
  const ensureAllLevels = () => {
    const expectedLevels = ["Beginner", "Intermediate", "Advanced", "Expert"]
    const dataMap = new Map(data.map(item => [item.level, item]))
    
    return expectedLevels.map(level => {
      if (dataMap.has(level)) {
        return dataMap.get(level)!
      } else {
        // Create placeholder data if level is missing
        return {
          level,
          engagement: 0,
          attention: 0,
          cognitive_load: 0,
          learning_efficiency: 0
        }
      }
    })
  }

  const chartData = data.length > 0 ? ensureAllLevels() : []

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground">
        <p>No training progress data available</p>
      </div>
    )
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="level" label={{ value: "Training Level", position: "insideBottom", offset: -5 }} />
          <YAxis label={{ value: "Score", angle: -90, position: "insideLeft" }} />
          <Tooltip
            formatter={(value: number, name: string) => [
              typeof value === "number" ? value.toFixed(2) : value,
              name.charAt(0).toUpperCase() + name.slice(1).replace("_", " ")
            ]}
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="engagement" 
            name="Engagement" 
            stroke="#8884d8" 
            activeDot={{ r: 8 }}
            connectNulls={false}
          />
          <Line 
            type="monotone" 
            dataKey="attention" 
            name="Attention" 
            stroke="#82ca9d"
            connectNulls={false}
          />
          <Line 
            type="monotone" 
            dataKey="cognitive_load" 
            name="Cognitive Load" 
            stroke="#ffc658"
            connectNulls={false}
          />
          <Line 
            type="monotone" 
            dataKey="learning_efficiency" 
            name="Learning Efficiency" 
            stroke="#ff7300"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
