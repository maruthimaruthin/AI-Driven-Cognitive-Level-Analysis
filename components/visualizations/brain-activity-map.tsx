"use client"

import { useEffect, useRef, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { EEGData } from "@/lib/types"

interface BrainActivityMapProps {
  data: EEGData[]
}

export default function BrainActivityMap({ data }: BrainActivityMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedMetric, setSelectedMetric] = useState<string>("alpha")

  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    drawBrainMap(ctx, data, selectedMetric)
  }, [data, selectedMetric])

  const drawBrainMap = (ctx: CanvasRenderingContext2D, data: EEGData[], metric: string) => {
    const width = ctx.canvas.width
    const height = ctx.canvas.height

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Draw head outline
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) * 0.4

    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.strokeStyle = "black"
    ctx.lineWidth = 2
    ctx.stroke()

    // Define electrode positions (normalized coordinates)
    const electrodePositions = {
      Fp1: { x: -0.3, y: -0.8 },
      Fp2: { x: 0.3, y: -0.8 },
      Fp3: { x: -0.6, y: -0.6 },
      Fp4: { x: 0.6, y: -0.6 },
      F3: { x: -0.5, y: -0.3 },
      F4: { x: 0.5, y: -0.3 },
      F5: { x: -0.7, y: 0 },
      F6: { x: 0.7, y: 0 },
    }

    // Calculate average values for each electrode
    const electrodeValues: Record<string, number> = {}

    Object.keys(electrodePositions).forEach((electrode) => {
      let values: number[] = []

      if (metric === "alpha") {
        values = data.map((item) => item.Alpha_Power)
      } else if (metric === "beta") {
        values = data.map((item) => item.Beta_Power)
      } else if (metric === "theta") {
        values = data.map((item) => item.Theta_Power)
      } else if (metric === "delta") {
        values = data.map((item) => item.Delta_Power)
      } else if (metric === "gamma") {
        values = data.map((item) => item.Gamma_Power)
      } else if (metric === "engagement") {
        values = data.map((item) => item.Engagement_Index)
      } else if (metric === "electrode") {
        values = data.map((item) => item[electrode as keyof EEGData] as number)
      }

      electrodeValues[electrode] = values.reduce((sum, val) => sum + val, 0) / values.length
    })

    // Find min and max values for color scaling
    const values = Object.values(electrodeValues)
    const minValue = Math.min(...values)
    const maxValue = Math.max(...values)

    // Draw electrodes and interpolate activity between them
    drawInterpolatedActivity(ctx, electrodePositions, electrodeValues, centerX, centerY, radius, minValue, maxValue)

    // Draw electrode labels
    Object.entries(electrodePositions).forEach(([electrode, position]) => {
      const x = centerX + position.x * radius
      const y = centerY + position.y * radius

      ctx.fillStyle = "black"
      ctx.font = "12px sans-serif"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(electrode, x, y - 15)
    })

    // Draw color scale
    drawColorScale(ctx, width, height, minValue, maxValue)
  }

  const drawInterpolatedActivity = (
    ctx: CanvasRenderingContext2D,
    positions: Record<string, { x: number; y: number }>,
    values: Record<string, number>,
    centerX: number,
    centerY: number,
    radius: number,
    minValue: number,
    maxValue: number,
  ) => {
    // Create a grid of points to interpolate
    const gridSize = 50
    const step = (radius * 2) / gridSize

    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = centerX - radius + i * step
        const y = centerY - radius + j * step

        // Check if point is inside head
        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
        if (distance > radius) continue

        // Interpolate value at this point using inverse distance weighting
        let weightedSum = 0
        let weightSum = 0

        Object.entries(positions).forEach(([electrode, position]) => {
          const electrodeX = centerX + position.x * radius
          const electrodeY = centerY + position.y * radius

          const distanceToElectrode = Math.sqrt((x - electrodeX) ** 2 + (y - electrodeY) ** 2)
          const weight = 1 / (distanceToElectrode ** 2 + 0.1) // Add small constant to avoid division by zero

          weightedSum += values[electrode] * weight
          weightSum += weight
        })

        const interpolatedValue = weightedSum / weightSum

        // Map value to color
        const normalizedValue = (interpolatedValue - minValue) / (maxValue - minValue || 1)
        const color = getHeatmapColor(normalizedValue)

        // Draw pixel
        ctx.fillStyle = color
        ctx.fillRect(x, y, step, step)
      }
    }

    // Draw electrodes on top
    Object.entries(positions).forEach(([electrode, position]) => {
      const x = centerX + position.x * radius
      const y = centerY + position.y * radius

      ctx.beginPath()
      ctx.arc(x, y, 5, 0, 2 * Math.PI)
      ctx.fillStyle = "white"
      ctx.fill()
      ctx.strokeStyle = "black"
      ctx.lineWidth = 1
      ctx.stroke()
    })
  }

  const drawColorScale = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    minValue: number,
    maxValue: number,
  ) => {
    const scaleWidth = 20
    const scaleHeight = height * 0.6
    const startX = width - scaleWidth - 20
    const startY = (height - scaleHeight) / 2

    // Draw gradient
    for (let i = 0; i < scaleHeight; i++) {
      const normalizedValue = 1 - i / scaleHeight
      const color = getHeatmapColor(normalizedValue)

      ctx.fillStyle = color
      ctx.fillRect(startX, startY + i, scaleWidth, 1)
    }

    // Draw border
    ctx.strokeStyle = "black"
    ctx.lineWidth = 1
    ctx.strokeRect(startX, startY, scaleWidth, scaleHeight)

    // Draw labels
    ctx.fillStyle = "black"
    ctx.font = "12px sans-serif"
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"

    ctx.fillText(maxValue.toFixed(2), startX - 5, startY)
    ctx.fillText(((minValue + maxValue) / 2).toFixed(2), startX - 5, startY + scaleHeight / 2)
    ctx.fillText(minValue.toFixed(2), startX - 5, startY + scaleHeight)
  }

  const getHeatmapColor = (value: number) => {
    // Color gradient from blue (low) to red (high)
    const hue = (1 - value) * 240 // 240 (blue) to 0 (red)
    return `hsl(${hue}, 100%, 50%)`
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Select value={selectedMetric} onValueChange={setSelectedMetric}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select metric" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="alpha">Alpha Power</SelectItem>
            <SelectItem value="beta">Beta Power</SelectItem>
            <SelectItem value="theta">Theta Power</SelectItem>
            <SelectItem value="delta">Delta Power</SelectItem>
            <SelectItem value="gamma">Gamma Power</SelectItem>
            <SelectItem value="engagement">Engagement Index</SelectItem>
            <SelectItem value="electrode">Electrode Activity</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-center">
        <canvas ref={canvasRef} width={500} height={500} className="max-w-full" />
      </div>

      <p className="text-sm text-muted-foreground text-center">
        Topographic map showing{" "}
        {selectedMetric === "electrode" ? "raw electrode activity" : `${selectedMetric} power distribution`} across the
        brain.
      </p>
    </div>
  )
}
