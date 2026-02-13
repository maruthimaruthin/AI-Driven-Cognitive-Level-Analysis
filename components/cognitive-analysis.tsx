"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { analyzeCognitiveStates, analyzeTrainingImpact } from "@/lib/cognitive-analysis"
import BrainActivityMap from "./visualizations/brain-activity-map"
import CognitiveStateTimeline from "./charts/cognitive-state-timeline"
import TrainingProgressChart from "./charts/training-progress-chart"
import CognitiveLoadComparison from "./charts/cognitive-load-comparison"
import AttentionAnalysis from "./charts/attention-analysis"
import { useData } from "@/lib/data-context"

export default function CognitiveAnalysis() {
  const { data, isLoading: isDataLoading } = useData()
  const [selectedSubject, setSelectedSubject] = useState<string>("all")
  const [selectedTask, setSelectedTask] = useState<string>("all")

  const uniqueSubjects = useMemo(() => Array.from(new Set(data.map((item) => item.Subject_ID))), [data])
  const uniqueTasks = useMemo(() => Array.from(new Set(data.map((item) => item.Task_Type))), [data])

  const filteredData = useMemo(() => {
    if (data.length === 0) return []

    const result = data.filter((item) => {
      if (selectedSubject !== "all" && item.Subject_ID !== selectedSubject) return false
      if (selectedTask !== "all" && item.Task_Type !== selectedTask) return false
      return true
    })

    return result.length > 0 ? result : data
  }, [data, selectedSubject, selectedTask])

  const cognitiveAnalysis = useMemo(() => analyzeCognitiveStates(filteredData), [filteredData])
  const trainingAnalysis = useMemo(() => analyzeTrainingImpact(data), [data])

  if (isDataLoading) {
    return <p>Loading cognitive analysis...</p>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cognitive State Analysis</CardTitle>
          <CardDescription>Analyze cognitive states and learning patterns of abacus students</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0 mb-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {uniqueSubjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Task Type</label>
              <Select value={selectedTask} onValueChange={setSelectedTask}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select task" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks</SelectItem>
                  {uniqueTasks.map((task) => (
                    <SelectItem key={task} value={task}>
                      {task}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs defaultValue="brain-activity" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
              <TabsTrigger value="brain-activity">Brain Activity</TabsTrigger>
              <TabsTrigger value="cognitive-states">Cognitive States</TabsTrigger>
              <TabsTrigger value="training-impact">Training Impact</TabsTrigger>
              <TabsTrigger value="cognitive-load">Cognitive Load</TabsTrigger>
              <TabsTrigger value="attention">Attention Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="brain-activity" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Brain Activity Visualization</CardTitle>
                  <CardDescription>Topographic map of brain activity across electrode positions</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center py-6">
                  <BrainActivityMap data={filteredData} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cognitive-states" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Cognitive State Timeline</CardTitle>
                  <CardDescription>Changes in cognitive states over time during tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <CognitiveStateTimeline data={filteredData} />
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2">
                {cognitiveAnalysis && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle>Cognitive State Distribution</CardTitle>
                        <CardDescription>Percentage of time spent in each cognitive state</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(cognitiveAnalysis.stateDistribution).map(
                            ([state, percentage]: [string, any]) => (
                              <div key={state} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium">{state}</span>
                                  <span className="text-sm text-muted-foreground">
                                    {(percentage * 100).toFixed(1)}%
                                  </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                                  <div className="h-full bg-primary" style={{ width: `${percentage * 100}%` }} />
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>State Transition Analysis</CardTitle>
                        <CardDescription>Frequency of transitions between cognitive states</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {cognitiveAnalysis && Object.keys(cognitiveAnalysis.stateTransitions).length > 0 ? (
                            Object.entries(cognitiveAnalysis.stateTransitions).map(
                              ([transition, frequency]: [string, any]) => (
                                <div key={transition} className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{transition}</span>
                                    <span className="text-sm text-muted-foreground">{frequency} times</span>
                                  </div>
                                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                                    <div
                                      className="h-full bg-primary"
                                      style={{ width: `${(frequency / cognitiveAnalysis.maxTransition) * 100}%` }}
                                    />
                                  </div>
                                </div>
                              ),
                            )
                          ) : (
                            <div className="text-center py-8 text-muted-foreground">
                              <p>No state transitions detected in the current dataset.</p>
                              <p className="text-sm mt-2">
                                This could be because:
                                <br />• All data points have the same cognitive state
                                <br />• The dataset is too small to detect transitions
                                <br />• Time-based ordering is not available
                              </p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            </TabsContent>

            <TabsContent value="training-impact" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Training Progress Impact</CardTitle>
                  <CardDescription>How cognitive metrics change with training experience</CardDescription>
                </CardHeader>
                <CardContent>
                  <TrainingProgressChart data={trainingAnalysis?.progressData || []} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cognitive-load" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Cognitive Load Comparison</CardTitle>
                  <CardDescription>Comparing cognitive load across different training levels and tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <CognitiveLoadComparison data={filteredData} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attention" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Attention Level Analysis</CardTitle>
                  <CardDescription>Detailed analysis of attention patterns during tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <AttentionAnalysis data={filteredData} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
