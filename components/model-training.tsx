"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { preprocessData, splitDataset } from "@/lib/data-processing"
import { trainCNNModel, trainLSTMModel, trainTransformerModel } from "@/lib/model-training"
import { AlertCircle, Brain, CheckCircle2, Loader2 } from "lucide-react"
import ModelPerformanceChart from "./charts/model-performance-chart"
import ConfusionMatrix from "./charts/confusion-matrix"
import FeatureImportance from "./charts/feature-importance"
import { useData } from "@/lib/data-context"

export default function ModelTraining() {
  const { data, isLoading: isDataLoading } = useData()
  const [isTraining, setIsTraining] = useState(false)
  const [modelType, setModelType] = useState("cnn")
  const [splitRatio, setSplitRatio] = useState(80)
  const [epochs, setEpochs] = useState(50)
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [modelResults, setModelResults] = useState<any>(null)
  const [trainingError, setTrainingError] = useState<string | null>(null)

  const handleTrainModel = async () => {
    try {
      setIsTraining(true)
      setTrainingProgress(0)
      setTrainingError(null)

      // Preprocess data
      const preprocessedData = preprocessData(data)

      // Split dataset
      const { trainData, testData } = splitDataset(preprocessedData, splitRatio / 100)

      // Train selected model with progress updates
      const updateProgress = (progress: number) => {
        setTrainingProgress(progress)
      }

      let results
      switch (modelType) {
        case "cnn":
          results = await trainCNNModel(trainData, testData, epochs, updateProgress)
          break
        case "lstm":
          results = await trainLSTMModel(trainData, testData, epochs, updateProgress)
          break
        case "transformer":
          results = await trainTransformerModel(trainData, testData, epochs, updateProgress)
          break
        default:
          throw new Error("Invalid model type")
      }

      setModelResults(results)
    } catch (error) {
      console.error("Error training model:", error)
      setTrainingError(error instanceof Error ? error.message : "Unknown error occurred")
    } finally {
      setIsTraining(false)
      setTrainingProgress(100)
    }
  }

  if (isDataLoading) {
    return <p>Loading model training module...</p>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Deep Learning Model Training</CardTitle>
          <CardDescription>Train and evaluate different neural network architectures on EEG data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Model Architecture</label>
              <Select value={modelType} onValueChange={setModelType} disabled={isTraining}>
                <SelectTrigger>
                  <SelectValue placeholder="Select model type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cnn">Convolutional Neural Network (CNN)</SelectItem>
                  <SelectItem value="lstm">Long Short-Term Memory (LSTM)</SelectItem>
                  <SelectItem value="transformer">Transformer Network</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Training/Test Split (%)</label>
              <div className="pt-2">
                <Slider
                  value={[splitRatio]}
                  min={50}
                  max={90}
                  step={5}
                  onValueChange={(value) => setSplitRatio(value[0])}
                  disabled={isTraining}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>50/50</span>
                  <span>
                    {splitRatio}/{100 - splitRatio}
                  </span>
                  <span>90/10</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Training Epochs</label>
              <div className="pt-2">
                <Slider
                  value={[epochs]}
                  min={10}
                  max={100}
                  step={5}
                  onValueChange={(value) => setEpochs(value[0])}
                  disabled={isTraining}
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>10</span>
                  <span>{epochs}</span>
                  <span>100</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <Button onClick={handleTrainModel} disabled={isTraining} className="w-full max-w-md" size="lg">
              {isTraining ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Training Model...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-4 w-4" />
                  Train Model
                </>
              )}
            </Button>
          </div>

          {isTraining && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Training Progress</span>
                <span className="text-sm font-medium">{trainingProgress}%</span>
              </div>
              <Progress value={trainingProgress} />
            </div>
          )}

          {trainingError && (
            <div className="rounded-md bg-destructive/15 p-4 text-destructive flex items-start">
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
              <div>
                <h4 className="font-medium">Training Error</h4>
                <p className="text-sm">{trainingError}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {modelResults && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Model Evaluation Results</CardTitle>
                <CardDescription>Performance metrics and visualizations for the trained model</CardDescription>
              </div>
              <div className="flex items-center text-sm font-medium text-green-600">
                <CheckCircle2 className="mr-1 h-4 w-4" />
                Training Complete
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="metrics" className="space-y-4">
              <TabsList>
                <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
                <TabsTrigger value="confusion">Confusion Matrix</TabsTrigger>
                <TabsTrigger value="importance">Feature Importance</TabsTrigger>
              </TabsList>

              <TabsContent value="metrics" className="space-y-4">
                <div className="grid gap-6 md:grid-cols-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{(modelResults.accuracy * 100).toFixed(2)}%</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Precision</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{(modelResults.precision * 100).toFixed(2)}%</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Recall</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{(modelResults.recall * 100).toFixed(2)}%</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">F1 Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{(modelResults.f1Score * 100).toFixed(2)}%</div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Training History</CardTitle>
                    <CardDescription>Model accuracy and loss over training epochs</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ModelPerformanceChart history={modelResults.history} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="confusion" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Confusion Matrix</CardTitle>
                    <CardDescription>Visualization of model predictions vs actual labels</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ConfusionMatrix matrix={modelResults.confusionMatrix} labels={modelResults.labels} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="importance" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Feature Importance</CardTitle>
                    <CardDescription>Relative importance of EEG features in model predictions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FeatureImportance data={modelResults.featureImportance} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button
              variant="outline"
              className="ml-auto"
              onClick={() => {
                // This would trigger a model download in a real implementation
                alert("Model export functionality would be implemented here")
              }}
            >
              Export Model
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}
