"use client"

import { useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { EEGData } from "@/lib/types"

interface FeatureDistributionProps {
  data: EEGData[]
}

export default function FeatureDistribution({ data }: FeatureDistributionProps) {
  const [selectedFeature, setSelectedFeature] = useState<string>("Alpha_Power")

  // Features that can be visualized
  const features = [
    { value: "Alpha_Power", label: "Alpha Power" },
    { value: "Beta_Power", label: "Beta Power" },
    { value: "Theta_Power", label: "Theta Power" },
    { value: "Delta_Power", label: "Delta Power" },
    { value: "Gamma_Power", label: "Gamma Power" },
    { value: "Engagement_Index", label: "Engagement Index" },
  ]

  // Create histogram data for the selected feature
  const createHistogram = () => {
    const values = data.map((item) => item[selectedFeature as keyof EEGData] as number)

    // Find min and max values
    const min = Math.min(...values)
    const max = Math.max(...values)

    // Create bins
    const binCount = 20
    const binWidth = (max - min) / binCount
    const bins = Array(binCount).fill(0)

    // Count values in each bin
    values.forEach((value) => {
      const binIndex = Math.min(Math.floor((value - min) / binWidth), binCount - 1)
      bins[binIndex]++
    })

    // Create histogram data
    return bins.map((count, index) => ({
      bin: (min + index * binWidth).toFixed(2),
      count,
    }))
  }

  const histogramData = createHistogram()

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select value={selectedFeature} onValueChange={setSelectedFeature}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select feature" />
          </SelectTrigger>
          <SelectContent>
            {features.map((feature) => (
              <SelectItem key={feature.value} value={feature.value}>
                {feature.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={histogramData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="bin"
              label={{
                value: features.find((f) => f.value === selectedFeature)?.label,
                position: "insideBottom",
                offset: -5,
              }}
            />
            <YAxis
              label={{
                value: "Frequency",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip
              formatter={(value: number) => [`${value} samples`, "Count"]}
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                borderColor: "hsl(var(--border))",
              }}
            />
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fill="url(#colorGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
