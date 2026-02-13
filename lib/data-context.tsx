"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { fetchEEGData } from "./data-service"
import type { EEGData } from "./types"

interface DataContextType {
  data: EEGData[]
  isLoading: boolean
  error: string | null
  updateData: (newData: EEGData[]) => void
  resetToDefaultData: () => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<EEGData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUsingCustomData, setIsUsingCustomData] = useState(false)

  useEffect(() => {
    if (!isUsingCustomData) {
      loadDefaultData()
    }
  }, [isUsingCustomData])

  const loadDefaultData = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const eegData = await fetchEEGData()
      setData(eegData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load EEG data")
      console.error("Error loading default EEG data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const updateData = (newData: EEGData[]) => {
    setData(newData)
    setIsUsingCustomData(true)
  }

  const resetToDefaultData = () => {
    setIsUsingCustomData(false)
  }

  return (
    <DataContext.Provider value={{ data, isLoading, error, updateData, resetToDefaultData }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
