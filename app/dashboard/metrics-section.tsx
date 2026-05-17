"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { MetricsVisualization } from "../components/metrics-visualization"
import { fetchPipelineMetrics } from "@/services/api"
import { ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"

export interface MetricsSectionProps {
  pipelineId: string
  sessionId: string
  modelName: string
  datasetName: string
  initialEvaluationData?: any
}

export function MetricsSection({ 
  pipelineId, 
  sessionId, 
  modelName, 
  datasetName, 
  initialEvaluationData 
}: MetricsSectionProps) {
  const [evaluationData, setEvaluationData] = useState(initialEvaluationData || null)
  const [isLoading, setIsLoading] = useState(!initialEvaluationData)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (!pipelineId || initialEvaluationData) return

    const loadMetrics = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await fetchPipelineMetrics(pipelineId)
        setEvaluationData(data)
      } catch (err) {
        console.error("Error loading metrics:", err)
        setError("Failed to load metrics data")
        toast({
          title: "Error loading metrics",
          description: err instanceof Error ? err.message : "An unknown error occurred",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadMetrics()
  }, [pipelineId, initialEvaluationData, toast])

  const handleExplainabilityClick = () => {
    router.push(`/explainability?pipelineId=${pipelineId}&sessionId=${sessionId}&modelName=${encodeURIComponent(modelName)}&datasetName=${encodeURIComponent(datasetName)}`)
  }

  return (
    <div className="space-y-4">
      <MetricsVisualization 
        pipelineId={pipelineId} 
        evaluationData={evaluationData} 
        isLoading={isLoading} 
      />
      
      {!isLoading && !error && (
        <Card>
          <CardHeader>
            <CardTitle>Model Insights</CardTitle>
            <CardDescription>
              Understand how your model makes decisions and what factors influence its predictions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleExplainabilityClick}
              className="w-full"
            >
              Explore Model Explainability <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
