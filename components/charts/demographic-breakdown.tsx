"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { EEGData } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface DemographicBreakdownProps {
  data: EEGData[]
}

export default function DemographicBreakdown({ data }: DemographicBreakdownProps) {
  // Count gender distribution
  const countGenders = () => {
    const genderCounts: Record<string, number> = {}

    data.forEach((item) => {
      const gender = item.Gender
      genderCounts[gender] = (genderCounts[gender] || 0) + 1
    })

    return Object.entries(genderCounts).map(([name, value]) => ({ name, value }))
  }

  // Count age distribution
  const countAges = () => {
    const ageCounts: Record<string, number> = {}

    data.forEach((item) => {
      const age = item.Age
      ageCounts[age] = (ageCounts[age] || 0) + 1
    })

    return Object.entries(ageCounts).map(([name, value]) => ({ name, value }))
  }

  const genderData = countGenders()
  const ageData = countAges()

  // Colors for different categories
  const GENDER_COLORS = ["#8884d8", "#82ca9d"]
  const AGE_COLORS = ["#0088fe", "#00c49f", "#ffbb28", "#ff8042", "#a4de6c"]

  return (
    <Tabs defaultValue="gender" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="gender">Gender</TabsTrigger>
        <TabsTrigger value="age">Age</TabsTrigger>
      </TabsList>

      <TabsContent value="gender" className="mt-2">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={genderData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {genderData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [`${value} subjects`, "Count"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  borderColor: "hsl(var(--border))",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </TabsContent>

      <TabsContent value="age" className="mt-2">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={ageData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {ageData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={AGE_COLORS[index % AGE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [`${value} subjects`, "Count"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  borderColor: "hsl(var(--border))",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </TabsContent>
    </Tabs>
  )
}
