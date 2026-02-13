"use client"

import { useEffect, useRef } from "react"
import type { EEGData } from "@/lib/types"

interface CorrelationMatrixProps {
  data: EEGData[]
}

export default function CorrelationMatrix({ data }: CorrelationMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Features to include in correlation matrix
    const features = ["Alpha_Power", "Beta_Power", "Theta_Power", "Delta_Power", "Gamma_Power", "Engagement_Index"]

    // Calculate correlations
    const correlations = calculateCorrelations(data, features)

    // Draw the correlation matrix
    drawCorrelationMatrix(ctx, correlations, features)
  }, [data])

  // Calculate Pearson correlation coefficient between two arrays
  const calculateCorrelation = (x: number[], y: number[]) => {
    const n = x.length
    if (n === 0) return 0

    const sumX = x.reduce((a, b) => a + b, 0)
    const sumY = y.reduce((a, b) => a + b, 0)
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0)
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0)
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0)

    const numerator = n * sumXY - sumX * sumY
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))

    return denominator === 0 ? 0 : numerator / denominator
  }

  // Calculate correlation matrix for all features
  const calculateCorrelations = (data: EEGData[], features: string[]) => {
    const matrix: number[][] = []

    for (let i = 0; i < features.length; i++) {
      matrix[i] = []
      for (let j = 0; j < features.length; j++) {
        const featureI = features[i]
        const featureJ = features[j]

        const valuesI = data.map((item) => item[featureI as keyof EEGData] as number)
        const valuesJ = data.map((item) => item[featureJ as keyof EEGData] as number)

        matrix[i][j] = calculateCorrelation(valuesI, valuesJ)
      }
    }

    return matrix
  }

  // Draw the correlation matrix on canvas
  const drawCorrelationMatrix = (ctx: CanvasRenderingContext2D, correlations: number[][], features: string[]) => {
    const width = ctx.canvas.width
    const height = ctx.canvas.height
    const n = features.length

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Calculate cell size
    const cellSize = Math.min(width, height) / (n + 1)
    const offsetX = (width - cellSize * n) / 2
    const offsetY = (height - cellSize * n) / 2

    // Draw feature labels
    ctx.font = "12px sans-serif"
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"

    for (let i = 0; i < n; i++) {
      // Draw row labels (y-axis)
      ctx.fillStyle = "black"
      ctx.fillText(features[i].replace("_", " "), offsetX - 5, offsetY + (i + 0.5) * cellSize)

      // Draw column labels (x-axis)
      ctx.save()
      ctx.translate(offsetX + (i + 0.5) * cellSize, offsetY - 5)
      ctx.rotate(-Math.PI / 4) // Rotate text for better readability
      ctx.textAlign = "right"
      ctx.fillText(features[i].replace("_", " "), 0, 0)
      ctx.restore()
    }

    // Draw correlation cells
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const correlation = correlations[i][j]

        // Map correlation value to color
        // -1 (negative) -> red, 0 -> white, 1 (positive) -> blue
        const r = correlation < 0 ? 255 : Math.round(255 * (1 - correlation))
        const b = correlation > 0 ? 255 : Math.round(255 * (1 + correlation))
        const g = Math.round(255 * (1 - Math.abs(correlation)))

        // Draw cell
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
        ctx.fillRect(offsetX + j * cellSize, offsetY + i * cellSize, cellSize, cellSize)

        // Draw correlation value
        ctx.fillStyle = Math.abs(correlation) > 0.5 ? "white" : "black"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(correlation.toFixed(2), offsetX + (j + 0.5) * cellSize, offsetY + (i + 0.5) * cellSize)
      }
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <canvas ref={canvasRef} width={500} height={500} className="max-w-full" />
      <p className="text-sm text-muted-foreground text-center">
        Correlation matrix showing relationships between EEG features.
        <br />
        Blue indicates positive correlation, red indicates negative correlation.
      </p>
    </div>
  )
}
