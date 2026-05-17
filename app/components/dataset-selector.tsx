"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Database, Brain, LineChart, Users, Image, MessageSquare, BarChart, AlertTriangle, HelpCircle } from "lucide-react"
import { DatasetGroups } from "@/app/types/dashboard"
import { cn } from "@/lib/utils"
import { Dataset, fetchDatasets, groupDatasetsByCategory } from "@/services/dataset"
import { toast } from "@/components/ui/use-toast"

export interface DatasetSelectorProps {
  onSelect: (dataset: string) => void
}

const TYPE_STYLES = {
  "classification": {
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
    icon: Brain,
    border: "hover:border-blue-400 dark:hover:border-blue-500",
  },
  "regression": {
    color: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
    icon: LineChart,
    border: "hover:border-green-400 dark:hover:border-green-500",
  },
  "clustering": {
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
    icon: Users,
    border: "hover:border-purple-400 dark:hover:border-purple-500",
  },
  "image classification": {
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
    icon: Image,
    border: "hover:border-orange-400 dark:hover:border-orange-500",
  },
  "nlp": {
    color: "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300",
    icon: MessageSquare,
    border: "hover:border-pink-400 dark:hover:border-pink-500",
  },
  "time series": {
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
    icon: BarChart,
    border: "hover:border-yellow-400 dark:hover:border-yellow-500",
  },
}

export function DatasetSelector({ onSelect }: DatasetSelectorProps) {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [groupedDatasets, setGroupedDatasets] = useState<Record<string, Dataset[]>>({})
  const [loading, setLoading] = useState(true)
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null)

  useEffect(() => {
    const loadDatasets = async () => {
      try {
        setLoading(true)
        const data = await fetchDatasets()
        setDatasets(data)
        setGroupedDatasets(groupDatasetsByCategory(data))
      } catch (error) {
        console.error("Error loading datasets:", error)
        toast({
          title: "Error loading datasets",
          description: "Failed to load datasets. Please try again later.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadDatasets()
  }, [])

  const handleDatasetClick = (dataset: Dataset) => {
    setSelectedDataset(dataset.id)
    onSelect(dataset.name)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(groupedDatasets).map(([category, categoryDatasets]) => (
          <Card key={category} className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20">
              <CardTitle className="capitalize">{category}</CardTitle>
              <CardDescription>
                {categoryDatasets.length} {categoryDatasets.length === 1 ? "dataset" : "datasets"} available
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {categoryDatasets.map((dataset) => (
                  <Button
                    key={dataset.id}
                    variant={selectedDataset === dataset.id ? "default" : "outline"}
                    className="w-full justify-start text-left"
                    onClick={() => handleDatasetClick(dataset)}
                  >
                    <Database className="mr-2 h-4 w-4" />
                    <div>
                      <div className="font-medium">{dataset.name}</div>
                      <div className="text-xs text-muted-foreground">{dataset.description}</div>
        </div>
            </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {datasets.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center p-6 text-center">
            <AlertTriangle className="h-10 w-10 text-yellow-500 mb-2" />
            <h3 className="text-lg font-medium">No datasets available</h3>
            <p className="text-sm text-muted-foreground mb-4">
              There are no datasets available. Please check back later or contact support.
            </p>
            <Button variant="outline">
              <HelpCircle className="mr-2 h-4 w-4" />
              Get Help
          </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
