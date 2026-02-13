export interface EEGData {
  Subject_ID: string
  Age: string
  Gender: string
  Training_Level: string
  Task_Type: string
  Time: number
  Alpha_Power: number
  Beta_Power: number
  Theta_Power: number
  Delta_Power: number
  Gamma_Power: number
  Engagement_Index: number
  Label: string
  Fp1: number
  Fp2: number
  Fp3: number
  Fp4: number
  F3: number
  F4: number
  F5: number
  F6: number
  [key: string]: string | number
}

export interface EEGDataSummary {
  totalSubjects: number
  trainingLevels: string[]
  taskTypes: string[]
  avgEngagement: number
  avgAlpha: number
  avgBeta: number
  avgTheta: number
  avgDelta: number
  avgGamma: number
  cognitiveStates: string[]
}
