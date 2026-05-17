"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Lightbulb } from "lucide-react"
import { Scatter, Line, Bubble } from "react-chartjs-2"

interface FeatureInteractionProps {
  features: string[]
  interactionStrengths?: number[][]
  onGenerateInteraction?: (feature1: string, feature2: string) => void
}

export function FeatureInteraction({ features, interactionStrengths, onGenerateInteraction }: FeatureInteractionProps) {
  const [feature1, setFeature1] = useState(features[0])
  const [feature2, setFeature2] = useState(features[1])
  const [activeTab, setActiveTab] = useState("heatmap")
  const [interactionThreshold, setInteractionThreshold] = useState(0.1)

  // Generate mock interaction data if not provided
  const mockInteractionStrengths =
    interactionStrengths ||
    Array.from({ length: features.length }, () => Array.from({ length: features.length }, () => Math.random()))

  // Prepare data for heatmap
  const heatmapData = {
    datasets: [
      {
        label: "Feature Interaction Strength",
        data: features.flatMap((f1, i) =>
          features.map((f2, j) => ({
            x: i,
            y: j,
            r: mockInteractionStrengths[i][j] * 20 + 5,
            v: mockInteractionStrengths[i][j],
          })),
        ),
        backgroundColor: (context: any) => {
          const value = context.raw?.v || 0
          return value > interactionThreshold
            ? `rgba(${255 - value * 200}, ${value * 200}, ${150}, 0.7)`
            : "rgba(200, 200, 200, 0.3)"
        },
      },
    ],
  }

  // Prepare data for partial dependence plot
  const pdpData = {
    labels: Array.from({ length: 11 }, (_, i) => (i / 10).toFixed(1)),
    datasets: [
      {
        label: `${feature1} (Low ${feature2})`,
        data: Array.from({ length: 11 }, () => Math.random() * 0.5 + 0.2),
        borderColor: "rgba(75, 192, 192, 1)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        tension: 0.1,
      },
      {
        label: `${feature1} (Medium ${feature2})`,
        data: Array.from({ length: 11 }, () => Math.random() * 0.5 + 0.4),
        borderColor: "rgba(54, 162, 235, 1)",
        backgroundColor: "rgba(54, 162, 235, 0.2)",
        tension: 0.1,
      },
      {
        label: `${feature1} (High ${feature2})`,
        data: Array.from({ length: 11 }, () => Math.random() * 0.5 + 0.6),
        borderColor: "rgba(153, 102, 255, 1)",
        backgroundColor: "rgba(153, 102, 255, 0.2)",
        tension: 0.1,
      },
    ],
  }

  // Prepare data for 3D interaction
  const interactionData = {
    datasets: [
      {
        label: "Feature Interaction",
        data: Array.from({ length: 50 }, () => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
          r: Math.random() * 10 + 5,
        })),
        backgroundColor: "rgba(255, 159, 64, 0.6)",
        borderColor: "rgba(255, 159, 64, 1)",
        borderWidth: 1,
      },
    ],
  }

  const handleGenerateInteraction = () => {
    if (onGenerateInteraction) {
      onGenerateInteraction(feature1, feature2)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Feature Interaction Analysis</CardTitle>
        <CardDescription>Discover how features interact with each other to influence model predictions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="feature1-select">Feature 1</Label>
            <Select value={feature1} onValueChange={setFeature1}>
              <SelectTrigger id="feature1-select">
                <SelectValue placeholder="Select feature" />
              </SelectTrigger>
              <SelectContent>
                {features.map((feature) => (
                  <SelectItem key={feature} value={feature}>
                    {feature}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="feature2-select">Feature 2</Label>
            <Select value={feature2} onValueChange={setFeature2}>
              <SelectTrigger id="feature2-select">
                <SelectValue placeholder="Select feature" />
              </SelectTrigger>
              <SelectContent>
                {features.map((feature) => (
                  <SelectItem key={feature} value={feature}>
                    {feature}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="heatmap" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="heatmap">Interaction Heatmap</TabsTrigger>
            <TabsTrigger value="pdp">Partial Dependence</TabsTrigger>
            <TabsTrigger value="3d">3D Interaction</TabsTrigger>
          </TabsList>

          <TabsContent value="heatmap" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Bubble
                data={heatmapData}
                options={{
                  responsive: true,
                  scales: {
                    x: {
                      title: {
                        display: true,
                        text: "Feature 1",
                      },
                      ticks: {
                        callback: (value) => features[value as number] || "",
                      },
                      min: -0.5,
                      max: features.length - 0.5,
                    },
                    y: {
                      title: {
                        display: true,
                        text: "Feature 2",
                      },
                      ticks: {
                        callback: (value) => features[value as number] || "",
                      },
                      min: -0.5,
                      max: features.length - 0.5,
                    },
                  },
                  plugins: {
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const dataPoint = context.raw as any
                          const f1 = features[dataPoint.x]
                          const f2 = features[dataPoint.y]
                          return `Interaction between ${f1} and ${f2}: ${dataPoint.v.toFixed(3)}`
                        },
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="interaction-threshold">Interaction Threshold</Label>
                <span className="text-sm">{interactionThreshold.toFixed(2)}</span>
              </div>
              <Slider
                id="interaction-threshold"
                min={0}
                max={1}
                step={0.01}
                value={[interactionThreshold]}
                onValueChange={(value) => setInteractionThreshold(value[0])}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Adjust to highlight stronger interactions (larger bubbles and greener colors)
              </p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Lightbulb className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">How to Read This Chart</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This heatmap shows the strength of interactions between pairs of features. Larger, greener bubbles
                    indicate stronger interactions. The strongest interaction is between{" "}
                    {
                      features[
                        mockInteractionStrengths
                          .flatMap((row, i) => row.map((val, j) => ({ i, j, val })))
                          .sort((a, b) => b.val - a.val)[0].i
                      ]
                    }{" "}
                    and{" "}
                    {
                      features[
                        mockInteractionStrengths
                          .flatMap((row, i) => row.map((val, j) => ({ i, j, val })))
                          .sort((a, b) => b.val - a.val)[0].j
                      ]
                    }
                    .
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="pdp" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Line
                data={pdpData}
                options={{
                  responsive: true,
                  scales: {
                    x: {
                      title: {
                        display: true,
                        text: feature1,
                      },
                    },
                    y: {
                      title: {
                        display: true,
                        text: "Predicted Value",
                      },
                      min: 0,
                      max: 1,
                    },
                  },
                }}
              />
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Lightbulb className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">How to Read This Chart</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This partial dependence plot shows how the predicted value changes as {feature1} varies, for
                    different values of {feature2}. The fact that the lines have different shapes indicates an
                    interaction between these features. If there were no interaction, the lines would be parallel.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="3d" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Scatter
                data={interactionData}
                options={{
                  responsive: true,
                  scales: {
                    x: {
                      title: {
                        display: true,
                        text: feature1,
                      },
                    },
                    y: {
                      title: {
                        display: true,
                        text: feature2,
                      },
                    },
                  },
                  plugins: {
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const dataPoint = context.raw as any
                          return `${feature1}: ${dataPoint.x.toFixed(2)}, ${feature2}: ${dataPoint.y.toFixed(
                            2,
                          )}, Prediction: ${dataPoint.r.toFixed(2)}`
                        },
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Lightbulb className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">How to Read This Chart</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This scatter plot shows how {feature1} and {feature2} jointly affect predictions. Each point
                    represents a data instance, with its position showing the feature values and its size indicating the
                    prediction value. Clusters of large points indicate regions where these features together lead to
                    high predictions.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Button onClick={handleGenerateInteraction} className="w-full">
          Generate Detailed Interaction Report
        </Button>
      </CardContent>
    </Card>
  )
}
