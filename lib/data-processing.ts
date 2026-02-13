import type { EEGData, EEGDataSummary } from "./types"

export function calculateDataSummary(data: EEGData[]): EEGDataSummary {
  // Get unique subjects
  const uniqueSubjects = new Set(data.map((item) => item.Subject_ID))

  // Get unique training levels
  const trainingLevels = Array.from(new Set(data.map((item) => item.Training_Level)))

  // Get unique task types
  const taskTypes = Array.from(new Set(data.map((item) => item.Task_Type)))

  // Get unique cognitive states (labels)
  const cognitiveStates = Array.from(new Set(data.map((item) => item.Label)))

  // Calculate average metrics
  const avgEngagement = data.reduce((sum, item) => sum + item.Engagement_Index, 0) / data.length
  const avgAlpha = data.reduce((sum, item) => sum + item.Alpha_Power, 0) / data.length
  const avgBeta = data.reduce((sum, item) => sum + item.Beta_Power, 0) / data.length
  const avgTheta = data.reduce((sum, item) => sum + item.Theta_Power, 0) / data.length
  const avgDelta = data.reduce((sum, item) => sum + item.Delta_Power, 0) / data.length
  const avgGamma = data.reduce((sum, item) => sum + item.Gamma_Power, 0) / data.length

  return {
    totalSubjects: uniqueSubjects.size,
    trainingLevels,
    taskTypes,
    avgEngagement,
    avgAlpha,
    avgBeta,
    avgTheta,
    avgDelta,
    avgGamma,
    cognitiveStates,
  }
}

export function preprocessData(data: EEGData[]) {
  // Normalize numerical features
  const features = [
    "Alpha_Power",
    "Beta_Power",
    "Theta_Power",
    "Delta_Power",
    "Gamma_Power",
    "Engagement_Index",
    "Fp1",
    "Fp2",
    "Fp3",
    "Fp4",
    "F3",
    "F4",
    "F5",
    "F6",
  ]

  // Calculate min and max for each feature
  const minMax: Record<string, { min: number; max: number }> = {}

  features.forEach((feature) => {
    const values = data.map((item) => item[feature as keyof EEGData] as number)
    minMax[feature] = {
      min: Math.min(...values),
      max: Math.max(...values),
    }
  })

  // Normalize data
  const normalizedData = data.map((item) => {
    const normalized: Record<string, any> = { ...item }

    features.forEach((feature) => {
      const value = item[feature as keyof EEGData] as number
      const { min, max } = minMax[feature]

      // Min-max normalization
      normalized[feature] = (value - min) / (max - min || 1)
    })

    return normalized
  })

  // Calculate additional features
  const enhancedData = normalizedData.map((item) => {
    // Alpha/Beta ratio (relaxation vs. concentration)
    const alphaBetaRatio = item.Alpha_Power / (item.Beta_Power || 1)

    // Theta/Beta ratio (attention)
    const thetaBetaRatio = item.Theta_Power / (item.Beta_Power || 1)

    // Delta/Theta ratio (deep vs. light sleep/meditation)
    const deltaThetaRatio = item.Delta_Power / (item.Theta_Power || 1)

    return {
      ...item,
      alphaBetaRatio,
      thetaBetaRatio,
      deltaThetaRatio,
    }
  })

  return enhancedData
}

export function splitDataset(data: any[], trainRatio: number) {
  // Shuffle data
  const shuffled = [...data].sort(() => Math.random() - 0.5)

  const trainSize = Math.floor(shuffled.length * trainRatio)
  const trainData = shuffled.slice(0, trainSize)
  const testData = shuffled.slice(trainSize)

  return { trainData, testData }
}
