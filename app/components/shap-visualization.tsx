"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Lightbulb, ArrowRight } from "lucide-react"
import { Bar } from "react-chartjs-2"

interface ShapVisualizationProps {
  shapValues: any
  baseValue: number
  features: string[]
  onExplain?: (explanation: any) => void
}

export function ShapVisualization({ shapValues, baseValue, features, onExplain }: ShapVisualizationProps) {
  const [activeTab, setActiveTab] = useState("waterfall")
  const [selectedInstance, setSelectedInstance] = useState(0)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [optimizationLevel, setOptimizationLevel] = useState(50)

  // Prepare data for waterfall chart
  const waterfallData = {
    labels: ["Base Value", ...features, "Final Prediction"],
    datasets: [
      {
        label: "Contribution",
        data: [
          baseValue,
          ...shapValues[selectedInstance].map((value: number) => Math.abs(value)),
          baseValue + shapValues[selectedInstance].reduce((a: number, b: number) => a + b, 0),
        ],
        backgroundColor: [
          "rgba(200, 200, 200, 0.6)",
          ...shapValues[selectedInstance].map((value: number) =>
            value > 0 ? "rgba(75, 192, 192, 0.6)" : "rgba(255, 99, 132, 0.6)",
          ),
          "rgba(153, 102, 255, 0.6)",
        ],
        borderColor: [
          "rgba(200, 200, 200, 1)",
          ...shapValues[selectedInstance].map((value: number) =>
            value > 0 ? "rgba(75, 192, 192, 1)" : "rgba(255, 99, 132, 1)",
          ),
          "rgba(153, 102, 255, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for force plot
  const forceData = {
    labels: features,
    datasets: [
      {
        label: "SHAP Value",
        data: shapValues[selectedInstance],
        backgroundColor: shapValues[selectedInstance].map((value: number) =>
          value > 0 ? "rgba(75, 192, 192, 0.6)" : "rgba(255, 99, 132, 0.6)",
        ),
        borderColor: shapValues[selectedInstance].map((value: number) =>
          value > 0 ? "rgba(75, 192, 192, 1)" : "rgba(255, 99, 132, 1)",
        ),
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for summary plot
  const summaryData = {
    labels: features,
    datasets: shapValues.map((values: number[], idx: number) => ({
      label: `Instance ${idx + 1}`,
      data: values,
      backgroundColor: `rgba(${75 + idx * 30}, ${192 - idx * 20}, ${192 - idx * 20}, 0.6)`,
      borderColor: `rgba(${75 + idx * 30}, ${192 - idx * 20}, ${192 - idx * 20}, 1)`,
      borderWidth: 1,
    })),
  }

  const handleExplain = () => {
    if (onExplain) {
      onExplain({
        instance: selectedInstance,
        baseValue,
        shapValues: shapValues[selectedInstance],
        features,
        prediction: baseValue + shapValues[selectedInstance].reduce((a: number, b: number) => a + b, 0),
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>SHAP Value Visualization</span>
          <div className="flex items-center space-x-2">
            <Label htmlFor="show-advanced" className="text-sm font-normal">
              Advanced Mode
            </Label>
            <Switch id="show-advanced" checked={showAdvanced} onCheckedChange={setShowAdvanced} />
          </div>
        </CardTitle>
        <CardDescription>
          Understand how each feature contributes to the prediction for a specific instance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label htmlFor="instance-selector">Select Instance</Label>
            <span className="text-sm">Instance {selectedInstance + 1}</span>
          </div>
          <Slider
            id="instance-selector"
            min={0}
            max={shapValues.length - 1}
            step={1}
            value={[selectedInstance]}
            onValueChange={(value) => setSelectedInstance(value[0])}
          />
        </div>

        <Tabs defaultValue="waterfall" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="waterfall">Waterfall Chart</TabsTrigger>
            <TabsTrigger value="force">Force Plot</TabsTrigger>
            <TabsTrigger value="summary">Summary Plot</TabsTrigger>
          </TabsList>

          <TabsContent value="waterfall" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Bar
                data={waterfallData}
                options={{
                  responsive: true,
                  scales: {
                    y: {
                      title: {
                        display: true,
                        text: "Prediction Value",
                      },
                    },
                  },
                  plugins: {
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const index = context.dataIndex
                          if (index === 0) {
                            return `Base Value: ${baseValue.toFixed(3)}`
                          } else if (index === waterfallData.labels.length - 1) {
                            return `Final Prediction: ${context.raw}`
                          } else {
                            const shapValue = shapValues[selectedInstance][index - 1]
                            return `Contribution: ${shapValue.toFixed(3)} (${
                              shapValue > 0 ? "increases" : "decreases"
                            } prediction)`
                          }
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
                    The waterfall chart shows how each feature contributes to push the prediction from the base value
                    (left) to the final prediction (right). Green bars push the prediction higher, while red bars push
                    it lower. The magnitude of each bar shows the strength of the effect.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="force" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Bar
                data={forceData}
                options={{
                  responsive: true,
                  indexAxis: "y",
                  scales: {
                    x: {
                      title: {
                        display: true,
                        text: "SHAP Value",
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
                    The force plot shows how each feature pushes the prediction higher (green bars to the right) or
                    lower (red bars to the left). Features are sorted by their impact, with the most influential
                    features at the top.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <Bar
                data={summaryData}
                options={{
                  responsive: true,
                  scales: {
                    y: {
                      title: {
                        display: true,
                        text: "SHAP Value",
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
                    The summary plot shows SHAP values across multiple instances, helping you understand how feature
                    impacts vary across different data points. Each color represents a different instance.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {showAdvanced && (
          <div className="space-y-4 pt-2 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium">Advanced Optimization Settings</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="optimization-level">Sampling Rate for Large Datasets</Label>
                <span className="text-sm">{optimizationLevel}%</span>
              </div>
              <Slider
                id="optimization-level"
                min={10}
                max={100}
                step={10}
                value={[optimizationLevel]}
                onValueChange={(value) => setOptimizationLevel(value[0])}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Lower values improve performance but may reduce explanation accuracy
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Switch id="use-kernel-shap" />
                <Label htmlFor="use-kernel-shap">Use Kernel SHAP (faster for black-box models)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="use-tree-shap" defaultChecked />
                <Label htmlFor="use-tree-shap">Use Tree SHAP (optimized for tree-based models)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="use-gpu" />
                <Label htmlFor="use-gpu">Use GPU acceleration when available</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="cache-results" defaultChecked />
                <Label htmlFor="cache-results">Cache results for faster repeated explanations</Label>
              </div>
            </div>
          </div>
        )}

        <Button onClick={handleExplain} className="w-full">
          Generate Natural Language Explanation <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  )
}
