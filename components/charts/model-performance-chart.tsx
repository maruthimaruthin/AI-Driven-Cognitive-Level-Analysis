"use client"

import { Line, LineChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface ModelPerformanceChartProps {
  history: {
    epoch: number
    accuracy: number
    loss: number
    val_accuracy: number
    val_loss: number
  }[]
}

export default function ModelPerformanceChart({ history }: ModelPerformanceChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="epoch" label={{ value: "Epoch", position: "insideBottom", offset: -5 }} />
          <YAxis yAxisId="left" label={{ value: "Accuracy", angle: -90, position: "insideLeft" }} />
          <YAxis yAxisId="right" orientation="right" label={{ value: "Loss", angle: 90, position: "insideRight" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              borderColor: "hsl(var(--border))",
            }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="accuracy"
            name="Training Accuracy"
            stroke="#8884d8"
            activeDot={{ r: 8 }}
          />
          <Line yAxisId="left" type="monotone" dataKey="val_accuracy" name="Validation Accuracy" stroke="#82ca9d" />
          <Line yAxisId="right" type="monotone" dataKey="loss" name="Training Loss" stroke="#ff7300" />
          <Line yAxisId="right" type="monotone" dataKey="val_loss" name="Validation Loss" stroke="#ff0000" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
