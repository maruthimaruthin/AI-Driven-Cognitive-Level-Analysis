"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { EEGDataSummary } from "@/lib/types"
import { calculateDataSummary } from "@/lib/data-processing"
import { useData } from "@/lib/data-context"
import BrainwaveDistributionChart from "./charts/brainwave-distribution-chart"
import CognitiveStateDistribution from "./charts/cognitive-state-distribution"
import TrainingLevelComparison from "./charts/training-level-comparison"
import DemographicBreakdown from "./charts/demographic-breakdown"
import ElectrodeActivityMap from "./charts/electrode-activity-map"

export default function Dashboard() {
  const { data, isLoading } = useData()
  const [summary, setSummary] = useState<EEGDataSummary | null>(null)

  useEffect(() => {
    if (data.length > 0) {
      setSummary(calculateDataSummary(data))
    }
  }, [data])

  if (isLoading || !summary) {
    return <p>Loading dashboard data...</p>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalSubjects}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Training Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.trainingLevels.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{summary.trainingLevels.join(", ")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Task Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.taskTypes.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{summary.taskTypes.join(", ")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg. Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.avgEngagement.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-1 md:col-span-2 lg:col-span-2">
          <CardHeader>
            <CardTitle>Brainwave Power Distribution</CardTitle>
            <CardDescription>Average power across different frequency bands</CardDescription>
          </CardHeader>
          <CardContent>
            <BrainwaveDistributionChart data={data} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cognitive State Distribution</CardTitle>
            <CardDescription>Distribution of cognitive states across subjects</CardDescription>
          </CardHeader>
          <CardContent>
            <CognitiveStateDistribution data={data} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engagement Index by Training Level</CardTitle>
            <CardDescription>How engagement varies with training experience</CardDescription>
          </CardHeader>
          <CardContent className="pb-4">
            <TrainingLevelComparison data={data} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Demographic Breakdown</CardTitle>
            <CardDescription>Age and gender distribution of subjects</CardDescription>
          </CardHeader>
          <CardContent>
            <DemographicBreakdown data={data} />
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle>Electrode Activity Map</CardTitle>
            <CardDescription>Average activity across electrode positions</CardDescription>
          </CardHeader>
          <CardContent>
            <ElectrodeActivityMap data={data} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
