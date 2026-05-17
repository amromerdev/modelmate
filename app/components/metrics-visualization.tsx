"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Bar, Line, Pie } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
} from "chart.js"

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement
)

export interface MetricsVisualizationProps {
  pipelineId: string
  evaluationData?: any
  isLoading?: boolean
}

export function MetricsVisualization({ pipelineId, evaluationData, isLoading = false }: MetricsVisualizationProps) {
  const [activeTab, setActiveTab] = useState("metrics")

  // Extract metrics from evaluation data
  const metrics = evaluationData?.metrics || {}
  const confusionMatrix = evaluationData?.confusion_matrix || null
  const trainingVisualization = evaluationData?.training_visualization || {
    labels: ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
    training_loss: [0.5, 0.4, 0.3, 0.2, 0.1],
    validation_loss: [0.55, 0.45, 0.35, 0.25, 0.15],
  }
  const featureImportance = evaluationData?.feature_importance || null

  // Prepare chart data
  const metricsChartData = {
    labels: Object.keys(metrics),
    datasets: [
      {
        label: "Score",
        data: Object.values(metrics),
        backgroundColor: [
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 99, 132, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
        ],
      },
    ],
  }

  const trainingChartData = {
    labels: trainingVisualization.labels,
    datasets: [
      {
        label: "Training Loss",
        data: trainingVisualization.training_loss,
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.5)",
        tension: 0.1,
      },
      {
        label: "Validation Loss",
        data: trainingVisualization.validation_loss,
        borderColor: "rgb(255, 99, 132)",
        backgroundColor: "rgba(255, 99, 132, 0.5)",
        tension: 0.1,
      },
    ],
  }

  // Prepare confusion matrix data if available
  let confusionMatrixData = null
  if (confusionMatrix) {
    confusionMatrixData = {
      labels: ["True Negative", "False Positive", "False Negative", "True Positive"],
      datasets: [
        {
          data: [
            confusionMatrix[0][0], // TN
            confusionMatrix[0][1], // FP
            confusionMatrix[1][0], // FN
            confusionMatrix[1][1], // TP
          ],
          backgroundColor: [
            "rgba(75, 192, 192, 0.6)",
            "rgba(255, 99, 132, 0.6)",
            "rgba(255, 206, 86, 0.6)",
            "rgba(54, 162, 235, 0.6)",
          ],
        },
      ],
    }
  }

  // Prepare feature importance data if available
  let featureImportanceData = null
  if (featureImportance && featureImportance.features && featureImportance.importance) {
    featureImportanceData = {
      labels: featureImportance.features,
      datasets: [
        {
          label: "Feature Importance",
          data: featureImportance.importance,
          backgroundColor: "rgba(75, 192, 192, 0.6)",
        },
      ],
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Model Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="metrics" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 mb-4">
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="confusion" disabled={!confusionMatrixData}>
              Confusion Matrix
            </TabsTrigger>
            <TabsTrigger value="features" disabled={!featureImportanceData}>
              Feature Importance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="metrics" className="h-[300px]">
            {Object.keys(metrics).length > 0 ? (
              <Bar
                data={metricsChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 1,
                    },
                  },
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No metrics data available</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="training" className="h-[300px]">
            <Line
              data={trainingChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          </TabsContent>

          <TabsContent value="confusion" className="h-[300px]">
            {confusionMatrixData ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-64 h-64">
                  <Pie
                    data={confusionMatrixData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No confusion matrix data available</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="features" className="h-[300px]">
            {featureImportanceData ? (
              <Bar
                data={featureImportanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  indexAxis: 'y',
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No feature importance data available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
