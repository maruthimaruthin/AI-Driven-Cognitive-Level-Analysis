"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { EEGData } from "@/lib/types"
import { DownloadIcon, FilterIcon, SearchIcon } from "lucide-react"
import CorrelationMatrix from "./charts/correlation-matrix"
import FeatureDistribution from "./charts/feature-distribution"
import { useData } from "@/lib/data-context"

export default function DataExplorer() {
  const { data: eegData, isLoading } = useData()
  const [filteredData, setFilteredData] = useState<EEGData[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [trainingLevel, setTrainingLevel] = useState<string>("all")
  const [taskType, setTaskType] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 10

  const [data, setData] = useState<EEGData[]>([])

  useEffect(() => {
    if (eegData.length > 0) {
      setData(eegData)
      setFilteredData(eegData)
    }
  }, [eegData])

  useEffect(() => {
    let result = [...data]

    // Apply search filter
    if (searchTerm) {
      result = result.filter((item) => item.Subject_ID.toLowerCase().includes(searchTerm.toLowerCase()))
    }

    // Apply training level filter
    if (trainingLevel !== "all") {
      result = result.filter((item) => item.Training_Level === trainingLevel)
    }

    // Apply task type filter
    if (taskType !== "all") {
      result = result.filter((item) => item.Task_Type === taskType)
    }

    setFilteredData(result)
    setCurrentPage(1) // Reset to first page when filters change
  }, [searchTerm, trainingLevel, taskType, data])

  const uniqueTrainingLevels = Array.from(new Set(data.map((item) => item.Training_Level)))
  const uniqueTaskTypes = Array.from(new Set(data.map((item) => item.Task_Type)))

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage)
  const startIndex = (currentPage - 1) * rowsPerPage
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage)

  if (isLoading) {
    return <p>Loading data explorer...</p>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>EEG Data Explorer</CardTitle>
          <CardDescription>Explore and filter the EEG dataset to gain insights</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="table" className="space-y-4">
            <TabsList>
              <TabsTrigger value="table">Data Table</TabsTrigger>
              <TabsTrigger value="correlation">Correlation Analysis</TabsTrigger>
              <TabsTrigger value="distribution">Feature Distribution</TabsTrigger>
            </TabsList>

            <TabsContent value="table" className="space-y-4">
              <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
                <div className="flex items-center space-x-2">
                  <SearchIcon className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by Subject ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-[250px]"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <FilterIcon className="h-4 w-4 text-muted-foreground" />
                  <Select value={trainingLevel} onValueChange={setTrainingLevel}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Training Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      {uniqueTrainingLevels.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <FilterIcon className="h-4 w-4 text-muted-foreground" />
                  <Select value={taskType} onValueChange={setTaskType}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Task Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tasks</SelectItem>
                      {uniqueTaskTypes.map((task) => (
                        <SelectItem key={task} value={task}>
                          {task}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="ml-auto"
                  onClick={() => {
                    // Generate CSV content from filtered data
                    const headers = [
                      "Subject_ID",
                      "Age",
                      "Gender",
                      "Training_Level",
                      "Task_Type",
                      "Time",
                      "Alpha_Power",
                      "Beta_Power",
                      "Theta_Power",
                      "Delta_Power",
                      "Gamma_Power",
                      "Engagement_Index",
                      "Label",
                    ]

                    const csvRows = [
                      headers.join(","), // Header row
                      ...filteredData.map((item) =>
                        headers
                          .map((header) => {
                            const value = item[header as keyof EEGData]
                            // Handle strings with commas by wrapping in quotes
                            return typeof value === "string" && value.includes(",") ? `"${value}"` : value
                          })
                          .join(","),
                      ),
                    ]

                    const csvContent = csvRows.join("\n")

                    // Create a blob and download link
                    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement("a")
                    link.setAttribute("href", url)
                    link.setAttribute("download", `abacus_eeg_data_export_${new Date().toISOString().slice(0, 10)}.csv`)
                    link.style.visibility = "hidden"
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                  }}
                >
                  <DownloadIcon className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject ID</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Training Level</TableHead>
                      <TableHead>Task Type</TableHead>
                      <TableHead>Alpha Power</TableHead>
                      <TableHead>Beta Power</TableHead>
                      <TableHead>Engagement Index</TableHead>
                      <TableHead>Label</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.length > 0 ? (
                      paginatedData.map((item, index) => (
                        <TableRow key={`${item.Subject_ID}-${index}`}>
                          <TableCell>{item.Subject_ID}</TableCell>
                          <TableCell>{item.Age}</TableCell>
                          <TableCell>{item.Gender}</TableCell>
                          <TableCell>{item.Training_Level}</TableCell>
                          <TableCell>{item.Task_Type}</TableCell>
                          <TableCell>{item.Alpha_Power.toFixed(2)}</TableCell>
                          <TableCell>{item.Beta_Power.toFixed(2)}</TableCell>
                          <TableCell>{item.Engagement_Index.toFixed(2)}</TableCell>
                          <TableCell>{item.Label}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} className="h-24 text-center">
                          No results found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-end space-x-2 py-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="correlation" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Correlation Matrix</CardTitle>
                  <CardDescription>Visualize relationships between different EEG features</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <CorrelationMatrix data={data} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="distribution" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Feature Distribution</CardTitle>
                  <CardDescription>Explore the distribution of key EEG features</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <FeatureDistribution data={data} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
