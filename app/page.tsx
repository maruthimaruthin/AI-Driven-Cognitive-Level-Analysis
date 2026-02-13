import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Dashboard from "@/components/dashboard"
import DataExplorer from "@/components/data-explorer"
import ModelTraining from "@/components/model-training"
import CognitiveAnalysis from "@/components/cognitive-analysis"
import DataUpload from "@/components/data-upload"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <div className="flex flex-col">
        <header className="bg-gradient-to-r from-purple-700 to-indigo-800 px-6 py-8 md:px-10">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              AI-Driven Cognitive Level Analysis
            </h1>
            <p className="mt-2 text-lg text-purple-100">
              Analyzing cognitive abilities of abacus students using EEG data
            </p>
          </div>
        </header>

        <div className="flex-1 space-y-6 p-6 md:p-10">
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="data-explorer">Data Explorer</TabsTrigger>
              <TabsTrigger value="model-training">Model Training</TabsTrigger>
              <TabsTrigger value="cognitive-analysis">Cognitive Analysis</TabsTrigger>
              <TabsTrigger value="data-upload">Upload Data</TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <Dashboard />
            </TabsContent>

            <TabsContent value="data-explorer" className="space-y-6">
              <DataExplorer />
            </TabsContent>

            <TabsContent value="model-training" className="space-y-6">
              <ModelTraining />
            </TabsContent>

            <TabsContent value="cognitive-analysis" className="space-y-6">
              <CognitiveAnalysis />
            </TabsContent>

            <TabsContent value="data-upload" className="space-y-6">
              <DataUpload />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  )
}
