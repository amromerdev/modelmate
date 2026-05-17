"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Bar, Line, Pie } from "react-chartjs-2"
import { BarChart2, LineChart, PieChart } from "lucide-react"

interface ModelEvaluationProps {
  pipelineId: string
  evaluationData: any
  isLoading?: boolean
}

export function ModelEvaluation({ pipelineId, evaluationData, isLoading = false }: ModelEvaluationProps) {
  const [activeTab, setActiveTab] = useState("overview")

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!evaluationData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Model Evaluation</CardTitle>
          <CardDescription>No evaluation data available.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const { evaluationVisualization, confusionMatrix, trainingVisualization, featureImportance } = evaluationData

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex items-center justify-between">
              <CardTitle>Model Evaluation</CardTitle>
              <TabsList>
                <TabsTrigger value="overview" className="flex items-center">
                  <PieChart className="mr-2 h-4 w-4" /> Overview
                </TabsTrigger>
                <TabsTrigger value="confusion" className="flex items-center">
                  <BarChart2 className="mr-2 h-4 w-4" /> Confusion Matrix
                </TabsTrigger>
                <TabsTrigger value="training" className="flex items-center">
                  <LineChart className="mr-2 h-4 w-4" /> Training Curves
                </TabsTrigger>
                <TabsTrigger value="features" className="flex items-center">
                  <BarChart2 className="mr-2 h-4 w-4" /> Feature Importance
                </TabsTrigger>
              </TabsList>
            </div>
          </Tabs>
        </CardHeader>
        <CardContent>
          <TabsContent value="overview" className="m-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {evaluationVisualization && <Pie data={evaluationVisualization} options={{ responsive: true }} />}
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  This chart shows the key performance metrics for your model:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start">
                    <span className="bg-red-100 text-red-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Accuracy
                    </span>
                    <span>
                      The proportion of predictions that were correct (both true positives and true negatives)
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Precision
                    </span>
                    <span>The proportion of positive predictions that were actually correct</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-yellow-100 text-yellow-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Recall
                    </span>
                    <span>The proportion of actual positives that were correctly identified</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      F1 Score
                    </span>
                    <span>The harmonic mean of precision and recall, providing a balance between the two</span>
                  </li>
                </ul>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="confusion" className="m-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {confusionMatrix && (
                  <Bar
                    data={confusionMatrix}
                    options={{
                      responsive: true,
                      scales: {
                        x: { stacked: true },
                        y: { stacked: true },
                      },
                    }}
                  />
                )}
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  The confusion matrix shows how your model's predictions compare to the actual values:
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-md">
                    <span className="font-medium">True Negatives (Top Left)</span>
                    <p>Correctly predicted negative cases</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-md">
                    <span className="font-medium">False Positives (Top Right)</span>
                    <p>Incorrectly predicted as positive</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-md">
                    <span className="font-medium">False Negatives (Bottom Left)</span>
                    <p>Incorrectly predicted as negative</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-md">
                    <span className="font-medium">True Positives (Bottom Right)</span>
                    <p>Correctly predicted positive cases</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="training" className="m-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {trainingVisualization && (
                  <Line
                    data={trainingVisualization}
                    options={{
                      responsive: true,
                      scales: {
                        y: {
                          title: {
                            display: true,
                            text: "Loss",
                          },
                        },
                        x: {
                          title: {
                            display: true,
                            text: "Epoch",
                          },
                        },
                      },
                    }}
                  />
                )}
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  The training curves show how the model's performance improved during training:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start">
                    <span className="bg-teal-100 text-teal-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Training Loss
                    </span>
                    <span>
                      How well the model is performing on the training data. Lower values indicate better fit.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-pink-100 text-pink-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Validation Loss
                    </span>
                    <span>How well the model is performing on unseen data. This helps detect overfitting.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-orange-100 text-orange-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Overfitting
                    </span>
                    <span>
                      If validation loss increases while training loss continues to decrease, the model may be
                      overfitting.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="features" className="m-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                {featureImportance && (
                  <Bar
                    data={{
                      labels: featureImportance.features,
                      datasets: [
                        {
                          label: "Importance",
                          data: featureImportance.importance,
                          backgroundColor: "rgba(75, 192, 192, 0.6)",
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      indexAxis: "y",
                      scales: {
                        x: {
                          title: {
                            display: true,
                            text: "Importance Score",
                          },
                        },
                      },
                    }}
                  />
                )}
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Feature importance shows which input variables have the most influence on your model's predictions:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start">
                    <span className="bg-purple-100 text-purple-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Insight
                    </span>
                    <span>
                      {featureImportance?.features[0]} has the highest importance, suggesting it's the most predictive
                      variable
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Usage
                    </span>
                    <span>
                      Use this to understand your model and potentially simplify it by focusing on important features
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="bg-green-100 text-green-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                      Caution
                    </span>
                    <span>Feature importance varies by model type and doesn't always indicate causality</span>
                  </li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </div>
  )
}
