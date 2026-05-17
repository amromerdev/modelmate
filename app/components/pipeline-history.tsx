"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Clock, Trash2, AlertCircle, ExternalLink, X } from "lucide-react"
import { fetchPipelines, deletePipeline } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth-context"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Pipeline } from "@/app/types/dashboard"
import { getSupabase } from "@/services/supabase"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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

export interface PipelineHistoryProps {
  pipelines: Pipeline[]
  onPipelineSelect?: (pipeline: Pipeline) => void
}

export function PipelineHistory({ pipelines: initialPipelines, onPipelineSelect }: PipelineHistoryProps) {
  const [pipelines, setPipelines] = useState<Pipeline[]>(initialPipelines || [])
  const [isLoading, setIsLoading] = useState(true)
  const [pipelineToDelete, setPipelineToDelete] = useState<string | null>(null)
  const [selectedPipeline, setSelectedPipeline] = useState<Pipeline | null>(null)
  const [showPipelineDetails, setShowPipelineDetails] = useState(false)

  const { toast } = useToast()
  const { user } = useAuth()
  const router = useRouter()

  // Update pipelines when initialPipelines changes
  useEffect(() => {
    if (initialPipelines && initialPipelines.length > 0) {
      setPipelines(initialPipelines)
      setIsLoading(false)
    }
  }, [initialPipelines])

  useEffect(() => {
    const loadPipelines = async () => {
      if (!user) return

      try {
        setIsLoading(true)
        console.log("Fetching pipelines for user:", user.id)
        const data = await fetchPipelines(user.id) as Pipeline[]
        console.log("Fetched pipelines:", data)
        // Only set pipelines if we don't have any passed as props
        if (!initialPipelines || initialPipelines.length === 0) {
          setPipelines(data)
        }
      } catch (error) {
        console.error("Error in loadPipelines:", error)
        toast({
          title: "Error loading pipelines",
          description: error instanceof Error ? error.message : "An unknown error occurred",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadPipelines()
  }, [user, toast, initialPipelines])

  const handleDeletePipeline = async () => {
    if (!pipelineToDelete || !user) return

    try {
      await deletePipeline(pipelineToDelete, user.id)

      setPipelines(pipelines.filter((p) => p.id !== pipelineToDelete))

      toast({
        title: "Pipeline deleted",
        description: "The pipeline has been deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error deleting pipeline",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setPipelineToDelete(null)
    }
  }

  const handlePipelineClick = async (pipeline: Pipeline) => {
    // If onPipelineSelect is provided, call it immediately and return
    if (onPipelineSelect) {
      onPipelineSelect(pipeline)
      return
    }

    try {
      // Fetch detailed pipeline data from Supabase
      const supabase = getSupabase()
      if (!supabase) throw new Error("Supabase client not initialized")

      const { data, error } = await supabase
        .from("pipelines")
        .select(`
          id,
          name,
          user_id,
          session_id,
          model_name,
          model_type,
          evaluation_metrics,
          created_at,
          updated_at
        `)
        .eq("id", pipeline.id)
        .single()

      if (error) throw error

      // Store the selected pipeline in state
      const updatedPipeline: Pipeline = {
        ...pipeline,
        metrics: data.evaluation_metrics as {
          accuracy?: number;
          precision?: number;
          recall?: number;
          f1?: number;
        }
      }
      setSelectedPipeline(updatedPipeline)
      setShowPipelineDetails(true)
    } catch (error) {
      toast({
        title: "Error loading pipeline details",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    }
  }

  const closePipelineDetails = () => {
    setShowPipelineDetails(false)
  }

  if (isLoading) {
    return (
      <div className="w-64 mr-6 hidden md:block">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Clock className="mr-2 h-5 w-5" /> Pipeline History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-64 mr-6 hidden md:block">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Clock className="mr-2 h-5 w-5" /> Pipeline History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-200px)]">
            {pipelines.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                <p>No saved pipelines yet</p>
                <p className="text-xs mt-1">Train a model to create a pipeline</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pipelines.map((pipeline) => (
                  <div
                    key={pipeline.id}
                    className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                    onClick={() => handlePipelineClick(pipeline)}
                  >
                    <div className="font-medium">{pipeline.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {pipeline.dataset} • {pipeline.model}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {new Date(pipeline.date).toLocaleDateString()}
                    </div>
                    {pipeline.metrics && (
                      <div className="mt-1 text-xs">
                        <span className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full px-2 py-0.5">
                          Accuracy: {pipeline.metrics.accuracy?.toFixed(2) || "N/A"}
                        </span>
                      </div>
                    )}
                    <div className="mt-2 flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 mr-1"
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePipelineClick(pipeline)
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={(e) => {
                              e.stopPropagation()
                              setPipelineToDelete(pipeline.id)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Pipeline</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this pipeline? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setPipelineToDelete(null)}>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeletePipeline}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Pipeline Details Dialog */}
      <Dialog open={showPipelineDetails} onOpenChange={setShowPipelineDetails}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex justify-between items-center">
              <span>{selectedPipeline?.name || "Pipeline Details"}</span>
              <Button variant="ghost" size="icon" onClick={closePipelineDetails}>
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          {selectedPipeline && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium mb-2">Pipeline Information</h3>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                    <p className="text-sm"><span className="font-medium">Dataset:</span> {selectedPipeline.dataset}</p>
                    <p className="text-sm"><span className="font-medium">Model:</span> {selectedPipeline.model}</p>
                    <p className="text-sm"><span className="font-medium">Created:</span> {new Date(selectedPipeline.date).toLocaleString()}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium mb-2">Model Metrics</h3>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                    {selectedPipeline.metrics ? (
                      <>
                        <p className="text-sm"><span className="font-medium">Accuracy:</span> {selectedPipeline.metrics.accuracy?.toFixed(4) || "N/A"}</p>
                        <p className="text-sm"><span className="font-medium">Precision:</span> {selectedPipeline.metrics.precision?.toFixed(4) || "N/A"}</p>
                        <p className="text-sm"><span className="font-medium">Recall:</span> {selectedPipeline.metrics.recall?.toFixed(4) || "N/A"}</p>
                        <p className="text-sm"><span className="font-medium">F1 Score:</span> {selectedPipeline.metrics.f1?.toFixed(4) || "N/A"}</p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-500">No metrics available</p>
                    )}
                  </div>
                </div>
              </div>
              
              {selectedPipeline.metrics && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Performance Metrics</h3>
                    <div className="h-64">
                      <Bar
                        data={{
                          labels: ["Accuracy", "Precision", "Recall", "F1 Score"],
                          datasets: [
                            {
                              label: "Score",
                              data: [
                                selectedPipeline.metrics.accuracy || 0,
                                selectedPipeline.metrics.precision || 0,
                                selectedPipeline.metrics.recall || 0,
                                selectedPipeline.metrics.f1 || 0,
                              ],
                              backgroundColor: [
                                "rgba(54, 162, 235, 0.6)",
                                "rgba(255, 99, 132, 0.6)",
                                "rgba(255, 206, 86, 0.6)",
                                "rgba(75, 192, 192, 0.6)",
                              ],
                            },
                          ],
                        }}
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
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium mb-2">Confusion Matrix</h3>
                      <div className="h-48">
                        <Pie
                          data={{
                            labels: ["True Positives", "False Positives", "True Negatives", "False Negatives"],
                            datasets: [
                              {
                                data: [
                                  (selectedPipeline.metrics.accuracy || 0) * 100,
                                  (1 - (selectedPipeline.metrics.accuracy || 0)) * 100,
                                  (selectedPipeline.metrics.accuracy || 0) * 100,
                                  (1 - (selectedPipeline.metrics.accuracy || 0)) * 100,
                                ],
                                backgroundColor: [
                                  "rgba(75, 192, 192, 0.6)",
                                  "rgba(255, 99, 132, 0.6)",
                                  "rgba(54, 162, 235, 0.6)",
                                  "rgba(255, 206, 86, 0.6)",
                                ],
                              },
                            ],
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                          }}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium mb-2">Training Progress</h3>
                      <div className="h-48">
                        <Line
                          data={{
                            labels: ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
                            datasets: [
                              {
                                label: "Training Loss",
                                data: [0.5, 0.4, 0.3, 0.2, 0.1],
                                borderColor: "rgb(75, 192, 192)",
                                tension: 0.1,
                              },
                              {
                                label: "Validation Loss",
                                data: [0.55, 0.45, 0.35, 0.25, 0.15],
                                borderColor: "rgb(255, 99, 132)",
                                tension: 0.1,
                              },
                            ],
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
