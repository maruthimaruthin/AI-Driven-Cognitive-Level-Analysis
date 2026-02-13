"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { EEGData } from "@/lib/types"

interface BrainwaveDistributionChartProps {
  data: EEGData[]
}

export default function BrainwaveDistributionChart({ data }: BrainwaveDistributionChartProps) {
  // Calculate average power for each brainwave type
  const calculateAverages = () => {
    const totalAlpha = data.reduce((sum, item) => sum + item.Alpha_Power, 0)
    const totalBeta = data.reduce((sum, item) => sum + item.Beta_Power, 0)
    const totalTheta = data.reduce((sum, item) => sum + item.Theta_Power, 0)
    const totalDelta = data.reduce((sum, item) => sum + item.Delta_Power, 0)
    const totalGamma = data.reduce((sum, item) => sum + item.Gamma_Power, 0)

    const count = data.length || 1 // Avoid division by zero

    return [
      { name: "Alpha", power: totalAlpha / count },
      { name: "Beta", power: totalBeta / count },
      { name: "Theta", power: totalTheta / count },
      { name: "Delta", power: totalDelta / count },
      { name: "Gamma", power: totalGamma / count },
    ]
  }

  const chartData = calculateAverages()

  return (
    <ChartContainer
      config={{
        power: {
          label: "Power",
          color: "hsl(var(--chart-1))",
        },
      }}
      className="h-[300px]"
    >
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="power" fill="var(--color-power)" name="Power" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
