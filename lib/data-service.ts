import type { EEGData } from "./types"

export async function fetchEEGData(): Promise<EEGData[]> {
  try {
    const response = await fetch(
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/AI_Driven_Cognitive_Abacus_EEG-6zN3LhbYRHbmiDeiOhGLkCjWoRf8AX.csv",
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch EEG data: ${response.status} ${response.statusText}`)
    }

    const csvText = await response.text()
    return parseCSV(csvText)
  } catch (error) {
    console.error("Error fetching EEG data:", error)

    // Return mock data for development/fallback
    return generateMockData()
  }
}

function parseCSV(csvText: string): EEGData[] {
  const lines = csvText.split("\n")
  const headers = lines[0].split(",")

  return lines
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const values = line.split(",")
      const record: Record<string, any> = {}

      headers.forEach((header, index) => {
        const value = values[index]?.trim()

        // Convert numeric values
        if (
          header === "Time" ||
          header === "Alpha_Power" ||
          header === "Beta_Power" ||
          header === "Theta_Power" ||
          header === "Delta_Power" ||
          header === "Gamma_Power" ||
          header === "Engagement_Index" ||
          header === "Fp1" ||
          header === "Fp2" ||
          header === "Fp3" ||
          header === "Fp4" ||
          header === "F3" ||
          header === "F4" ||
          header === "F5" ||
          header === "F6"
        ) {
          record[header] = value ? Number.parseFloat(value) : 0
        } else {
          record[header] = value || ""
        }
      })

      return record as EEGData
    })
}

function generateMockData(): EEGData[] {
  const mockData: EEGData[] = []
  const subjects = ["S1000", "S1001", "S1002", "S1003", "S1004"]
  const ages = ["8", "9", "10", "11", "12"]
  const genders = ["Male", "Female"]
  const trainingLevels = ["Beginner", "Intermediate", "Advanced", "Expert"]
  const taskTypes = ["Mental_Math", "Visual_Memory", "Pattern_Recognition", "Calculation_Speed"]
  const labels = ["High_Attention", "Medium_Attention", "Low_Attention", "Cognitive_Overload", "Relaxed"]

  // Generate 400 mock records to ensure all training levels are represented
  for (let i = 0; i < 400; i++) {
    const subjectIndex = Math.floor(i / 80) // 80 records per subject
    const subject = subjects[subjectIndex]
    const age = ages[Math.floor(Math.random() * ages.length)]
    const gender = genders[Math.floor(Math.random() * genders.length)]
    
    // Ensure even distribution across training levels
    const trainingLevel = trainingLevels[Math.floor(i / 100) % trainingLevels.length]
    const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)]

    // Create more realistic state transitions
    let label = labels[Math.floor(Math.random() * labels.length)]
    if (i > 0 && mockData[i - 1].Subject_ID === subject) {
      // 70% chance to stay in same state, 30% chance to transition
      if (Math.random() > 0.3) {
        label = mockData[i - 1].Label
      }
    }

    // Adjust metrics based on training level for more realistic progression
    const levelMultiplier = trainingLevels.indexOf(trainingLevel) + 1
    const baseEngagement = 0.5 + (levelMultiplier * 0.3)
    const baseAlpha = 5 + (levelMultiplier * 2)
    const baseBeta = 15 + (levelMultiplier * 3)

    mockData.push({
      Subject_ID: subject,
      Age: age,
      Gender: gender,
      Training_Level: trainingLevel,
      Task_Type: taskType,
      Time: (i % 80) * 1.25, // Sequential time for each subject
      Alpha_Power: baseAlpha + (Math.random() * 5),
      Beta_Power: baseBeta + (Math.random() * 10),
      Theta_Power: Math.random() * 10,
      Delta_Power: Math.random() * 5,
      Gamma_Power: Math.random() * 50,
      Engagement_Index: baseEngagement + (Math.random() * 1),
      Label: label,
      Fp1: Math.random() * 2 - 1,
      Fp2: Math.random() * 2 - 1,
      Fp3: Math.random() * 2 - 1,
      Fp4: Math.random() * 2 - 1,
      F3: Math.random() * 2 - 1,
      F4: Math.random() * 2 - 1,
      F5: Math.random() * 2 - 1,
      F6: Math.random() * 2 - 1,
    })
  }

  return mockData
}
