"use client"

import { useState } from "react"
import type { EEGData } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface ElectrodeActivityMapProps {
  data: EEGData[]
}

export default function ElectrodeActivityMap({ data }: ElectrodeActivityMapProps) {
  const [selectedMetric, setSelectedMetric] = useState<string>("average")

  // Calculate average values for each electrode
  const calculateElectrodeValues = () => {
    const electrodes = ["Fp1", "Fp2", "Fp3", "Fp4", "F3", "F4", "F5", "F6"]
    const result: Record<string, number> = {}

    electrodes.forEach((electrode) => {
      const values = data.map((item) => item[electrode as keyof EEGData] as number)

      if (selectedMetric === "average") {
        result[electrode] = values.reduce((sum, val) => sum + val, 0) / values.length
      } else if (selectedMetric === "max") {
        result[electrode] = Math.max(...values)
      } else if (selectedMetric === "min") {
        result[electrode] = Math.min(...values)
      }
    })

    return result
  }

  const electrodeValues = calculateElectrodeValues()

  // Find min and max values for color scaling
  const values = Object.values(electrodeValues)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)

  // Function to get color based on value
  const getColor = (value: number) => {
    const normalizedValue = (value - minValue) / (maxValue - minValue || 1)
    const hue = (1 - normalizedValue) * 240 // 240 (blue) to 0 (red)
    return `hsl(${hue}, 100%, 50%)`
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select value={selectedMetric} onValueChange={setSelectedMetric}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Select metric" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="average">Average</SelectItem>
            <SelectItem value="max">Maximum</SelectItem>
            <SelectItem value="min">Minimum</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="relative mx-auto h-[200px] w-[200px] rounded-full border border-border bg-muted/30">
        {/* Head outline */}
        <div className="absolute inset-0 rounded-full border-4 border-muted-foreground/20"></div>

        {/* Electrodes */}
        {Object.entries(electrodeValues).map(([electrode, value]) => {
          let top, left

          switch (electrode) {
            case "Fp1":
              top = "15%"
              left = "30%"
              break
            case "Fp2":
              top = "15%"
              left = "70%"
              break
            case "Fp3":
              top = "30%"
              left = "20%"
              break
            case "Fp4":
              top = "30%"
              left = "80%"
              break
            case "F3":
              top = "40%"
              left = "30%"
              break
            case "F4":
              top = "40%"
              left = "70%"
              break
            case "F5":
              top = "55%"
              left = "25%"
              break
            case "F6":
              top = "55%"
              left = "75%"
              break
            default:
              top = "50%"
              left = "50%"
          }

          return (
            <div
              key={electrode}
              className="absolute flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium text-white"
              style={{
                top,
                left,
                backgroundColor: getColor(value),
                transform: "translate(-50%, -50%)",
              }}
            >
              {electrode}
            </div>
          )
        })}
      </div>

      <div className="flex justify-center space-x-2 text-xs">
        <div className="flex items-center">
          <div className="mr-1 h-3 w-3 rounded-full" style={{ backgroundColor: getColor(minValue) }}></div>
          <span>Low</span>
        </div>
        <div className="flex items-center">
          <div
            className="mr-1 h-3 w-3 rounded-full"
            style={{ backgroundColor: getColor((minValue + maxValue) / 2) }}
          ></div>
          <span>Medium</span>
        </div>
        <div className="flex items-center">
          <div className="mr-1 h-3 w-3 rounded-full" style={{ backgroundColor: getColor(maxValue) }}></div>
          <span>High</span>
        </div>
      </div>
    </div>
  )
}
