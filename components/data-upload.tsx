"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { UploadIcon, AlertCircle, CheckCircle2, FileIcon, RefreshCw } from "lucide-react"
import type { EEGData } from "@/lib/types"
import { useData } from "@/lib/data-context"

export default function DataUpload() {
  const { updateData, resetToDefaultData } = useData()
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Check if file is CSV
      if (!selectedFile.name.endsWith(".csv")) {
        setError("Please upload a CSV file")
        setFile(null)
        return
      }

      setFile(selectedFile)
      setError(null)
      setSuccess(false)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file to upload")
      return
    }

    setIsUploading(true)
    setUploadProgress(0)
    setError(null)
    setSuccess(false)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const newProgress = prev + 5
          if (newProgress >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return newProgress
        })
      }, 100)

      // Read and parse the CSV file
      const text = await readFileAsText(file)
      const parsedData = parseCSV(text)

      // Validate the data structure
      validateEEGData(parsedData)

      // Complete the progress
      clearInterval(progressInterval)
      setUploadProgress(100)

      // Update the application data
      updateData(parsedData)

      setSuccess(true)

      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      setFile(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred")
    } finally {
      setIsUploading(false)
    }
  }

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          resolve(event.target.result as string)
        } else {
          reject(new Error("Failed to read file"))
        }
      }
      reader.onerror = () => reject(new Error("File read error"))
      reader.readAsText(file)
    })
  }

  const parseCSV = (csvText: string): EEGData[] => {
    const lines = csvText.split("\n")
    if (lines.length < 2) {
      throw new Error("CSV file is empty or invalid")
    }

    const headers = lines[0].split(",").map((h) => h.trim())

    // Check required headers
    const requiredHeaders = [
      "Subject_ID",
      "Age",
      "Gender",
      "Training_Level",
      "Task_Type",
      "Alpha_Power",
      "Beta_Power",
      "Theta_Power",
      "Delta_Power",
      "Gamma_Power",
      "Engagement_Index",
      "Label",
    ]

    const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))
    if (missingHeaders.length > 0) {
      throw new Error(`CSV is missing required headers: ${missingHeaders.join(", ")}`)
    }

    return lines
      .slice(1)
      .filter((line) => line.trim())
      .map((line, index) => {
        const values = line.split(",")
        const record: Record<string, any> = {}

        headers.forEach((header, i) => {
          const value = values[i]?.trim()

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
            const parsedValue = Number.parseFloat(value)
            if (isNaN(parsedValue)) {
              throw new Error(`Invalid numeric value at row ${index + 2}, column "${header}": ${value}`)
            }
            record[header] = parsedValue
          } else {
            record[header] = value || ""
          }
        })

        return record as EEGData
      })
  }

  const validateEEGData = (data: EEGData[]) => {
    if (data.length === 0) {
      throw new Error("No valid data rows found in the CSV file")
    }

    // Additional validation could be added here
    return true
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload EEG Dataset</CardTitle>
        <CardDescription>
          Upload your own EEG dataset in CSV format for analysis. The file must include required columns such as
          Subject_ID, Alpha_Power, Beta_Power, etc.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full max-w-sm items-center gap-1.5">
          <Input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={isUploading}
            className="cursor-pointer"
          />
        </div>

        {file && (
          <div className="flex items-center space-x-2 text-sm">
            <FileIcon className="h-4 w-4" />
            <span>{file.name}</span>
            <span className="text-muted-foreground">({(file.size / 1024).toFixed(2)} KB)</span>
          </div>
        )}

        {isUploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Uploading...</span>
              <span className="text-sm font-medium">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800">Success</AlertTitle>
            <AlertDescription className="text-green-700">
              Dataset uploaded and processed successfully! You can now explore your data in the Dashboard, Data
              Explorer, and other tabs.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-3">
        <Button onClick={handleUpload} disabled={!file || isUploading} className="w-full sm:w-auto">
          <UploadIcon className="mr-2 h-4 w-4" />
          {isUploading ? "Processing..." : "Upload Dataset"}
        </Button>

        <Button variant="outline" onClick={resetToDefaultData} className="w-full sm:w-auto">
          <RefreshCw className="mr-2 h-4 w-4" />
          Reset to Default Dataset
        </Button>
      </CardFooter>
    </Card>
  )
}
