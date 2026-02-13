"use client"

import { useEffect, useRef } from "react"

interface ConfusionMatrixProps {
  matrix: number[][]
  labels: string[]
}

export default function ConfusionMatrix({ matrix, labels }: ConfusionMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !matrix.length) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    drawConfusionMatrix(ctx, matrix, labels)
  }, [matrix, labels])

  const drawConfusionMatrix = (ctx: CanvasRenderingContext2D, matrix: number[][], labels: string[]) => {
    const width = ctx.canvas.width
    const height = ctx.canvas.height
    const n = labels.length

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Calculate cell size
    const cellSize = Math.min(width, height) / (n + 1)
    const offsetX = (width - cellSize * n) / 2
    const offsetY = (height - cellSize * n) / 2

    // Find max value for color scaling
    const maxValue = Math.max(...matrix.flat())

    // Draw labels
    ctx.font = "12px sans-serif"
    ctx.textAlign = "right"
    ctx.textBaseline = "middle"

    for (let i = 0; i < n; i++) {
      // Draw row labels (Actual)
      ctx.fillStyle = "black"
      ctx.fillText(labels[i], offsetX - 5, offsetY + (i + 0.5) * cellSize)

      // Draw column labels (Predicted)
      ctx.save()
      ctx.translate(offsetX + (i + 0.5) * cellSize, offsetY - 5)
      ctx.rotate(-Math.PI / 4) // Rotate text for better readability
      ctx.textAlign = "right"
      ctx.fillText(labels[i], 0, 0)
      ctx.restore()
    }

    // Draw title for axes
    ctx.textAlign = "center"
    ctx.fillText("Predicted", offsetX + (n * cellSize) / 2, offsetY - 30)

    ctx.save()
    ctx.translate(offsetX - 40, offsetY + (n * cellSize) / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText("Actual", 0, 0)
    ctx.restore()

    // Draw matrix cells
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const value = matrix[i][j]

        // Calculate color intensity based on value
        const intensity = value / maxValue
        const blue = Math.round(255 * intensity)

        // Highlight diagonal (correct predictions) with a different color
        const isCorrectPrediction = i === j

        // Draw cell
        ctx.fillStyle = isCorrectPrediction
          ? `rgba(0, 128, 0, ${intensity})` // Green for correct predictions
          : `rgba(0, 0, ${blue}, ${intensity})` // Blue for incorrect

        ctx.fillRect(offsetX + j * cellSize, offsetY + i * cellSize, cellSize, cellSize)

        // Draw cell border
        ctx.strokeStyle = "rgba(0, 0, 0, 0.2)"
        ctx.strokeRect(offsetX + j * cellSize, offsetY + i * cellSize, cellSize, cellSize)

        // Draw value
        ctx.fillStyle = intensity > 0.5 ? "white" : "black"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(value.toString(), offsetX + (j + 0.5) * cellSize, offsetY + (i + 0.5) * cellSize)
      }
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <canvas ref={canvasRef} width={500} height={500} className="max-w-full" />
      <div className="flex items-center justify-center space-x-6 text-sm">
        <div className="flex items-center">
          <div className="mr-2 h-4 w-4 bg-green-600"></div>
          <span>Correct Predictions</span>
        </div>
        <div className="flex items-center">
          <div className="mr-2 h-4 w-4 bg-blue-600"></div>
          <span>Incorrect Predictions</span>
        </div>
      </div>
    </div>
  )
}
