"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Bar, Scatter } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend)

interface DatasetVisualizationProps {
  datasetId: string
  datasetName: string
}

export function DatasetVisualization({ datasetId, datasetName }: DatasetVisualizationProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("histogram")
  const [visualizationData, setVisualizationData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchVisualizationData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        // Mock data for demonstration - in a real app, fetch from API
        const mockData = {
          histogram: {
            labels: Array.from({ length: 20 }, (_, i) => i.toString()),
            datasets: [
              {
                label: "Feature Distribution",
                data: Array.from({ length: 20 }, () => Math.random() * 100),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
              },
            ],
          },
          scatter: {
            datasets: [
              {
                label: "Feature Relationships",
                data: Array.from({ length: 50 }, () => ({
                  x: Math.random() * 100,
                  y: Math.random() * 100,
                })),
                backgroundColor: "rgba(255, 99, 132, 0.6)",
                borderColor: "rgba(255, 99, 132, 1)",
                borderWidth: 1,
              },
            ],
          },
          correlation: {
            labels: ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
            datasets: [
              {
                label: "Correlation with Target",
                data: [0.85, 0.65, 0.45, 0.25, 0.15],
                backgroundColor: [
                  "rgba(255, 99, 132, 0.6)",
                  "rgba(54, 162, 235, 0.6)",
                  "rgba(255, 206, 86, 0.6)",
                  "rgba(75, 192, 192, 0.6)",
                  "rgba(153, 102, 255, 0.6)",
                ],
                borderColor: [
                  "rgba(255, 99, 132, 1)",
                  "rgba(54, 162, 235, 1)",
                  "rgba(255, 206, 86, 1)",
                  "rgba(75, 192, 192, 1)",
                  "rgba(153, 102, 255, 1)",
                ],
                borderWidth: 1,
              },
            ],
          },
        }

        setVisualizationData(mockData)
      } catch (err) {
        console.error("Error fetching visualization data:", err)
        setError("Failed to load visualization data")
      } finally {
        setIsLoading(false)
      }
    }

    if (datasetId) {
      fetchVisualizationData()
    }
  }, [datasetId])

  const renderChart = () => {
    if (isLoading) {
      return <Skeleton className="w-full h-[400px]" />
    }

    if (error) {
      return <div className="text-center text-red-500 py-8">{error}</div>
    }

    if (!visualizationData) {
      return <div className="text-center text-gray-500 py-8">No visualization data available</div>
    }

    switch (activeTab) {
      case "histogram":
        return (
          <Bar
            data={visualizationData.histogram}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
                tooltip: {
                  mode: "index",
                  intersect: false,
                },
              },
              scales: {
                x: {
                  title: {
                    display: true,
                    text: "Value",
                  },
                  grid: {
                    display: true,
                    drawOnChartArea: true,
                    drawTicks: true,
                  },
                },
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: "Frequency",
                  },
                  grid: {
                    display: true,
                    drawOnChartArea: true,
                    drawTicks: true,
                  },
                },
              },
            }}
          />
        )
      case "scatter":
        return (
          <Scatter
            data={visualizationData.scatter}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
                tooltip: {
                  callbacks: {
                    label: (context) => `(${context.parsed.x.toFixed(2)}, ${context.parsed.y.toFixed(2)})`,
                  },
                },
              },
              scales: {
                x: {
                  title: {
                    display: true,
                    text: "Feature 1",
                  },
                  grid: {
                    display: true,
                    drawOnChartArea: true,
                    drawTicks: true,
                  },
                },
                y: {
                  title: {
                    display: true,
                    text: "Feature 2",
                  },
                  grid: {
                    display: true,
                    drawOnChartArea: true,
                    drawTicks: true,
                  },
                },
              },
            }}
          />
        )
      case "correlation":
        return (
          <Bar
            data={visualizationData.correlation}
            options={{
              indexAxis: "y",
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
                tooltip: {
                  callbacks: {
                    label: (context) => `Correlation: ${context.parsed.x.toFixed(2)}`,
                  },
                },
              },
              scales: {
                x: {
                  beginAtZero: true,
                  max: 1,
                  title: {
                    display: true,
                    text: "Correlation Coefficient",
                  },
                  grid: {
                    display: true,
                    drawOnChartArea: true,
                    drawTicks: true,
                  },
                },
                y: {
                  title: {
                    display: true,
                    text: "Features",
                  },
                  grid: {
                    display: false,
                  },
                },
              },
            }}
          />
        )
      default:
        return null
    }
  }

  return (
    <Card className="w-full shadow-md">
      <CardHeader>
        <CardTitle className="text-xl font-bold">{datasetName} Visualization</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="histogram">Distribution</TabsTrigger>
            <TabsTrigger value="scatter">Relationships</TabsTrigger>
            <TabsTrigger value="correlation">Correlation</TabsTrigger>
          </TabsList>
          <div className="w-full h-[400px] bg-white dark:bg-gray-800 rounded-md p-4">{renderChart()}</div>
        </Tabs>
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          <p>
            {activeTab === "histogram" && "This histogram shows the distribution of values for the selected feature."}
            {activeTab === "scatter" &&
              "This scatter plot shows the relationship between two key features in the dataset."}
            {activeTab === "correlation" &&
              "This chart shows the correlation between each feature and the target variable."}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
