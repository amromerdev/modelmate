"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth-context"
import { getDatasetById, getDatasetFileUrl, deleteDataset } from "@/services/supabase-storage"
import { fetchDatasetDetails } from "@/services/api"
import type { Dataset, DatasetPreview } from "@/types/dataset"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, Download, ChevronLeft, BarChart4, Table2, Trash2, Clock, FileType, Database } from "lucide-react"
import AuthGuard from "@/app/components/auth-guard"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function DatasetDetailPage() {
  return (
    <AuthGuard>
      <DatasetDetail />
    </AuthGuard>
  )
}

function DatasetDetail() {
  const params = useParams()
  const router = useRouter()
  const datasetId = params.id as string

  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [preview, setPreview] = useState<DatasetPreview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)

  const { toast } = useToast()
  const { user } = useAuth()

  useEffect(() => {
    const loadDataset = async () => {
      if (!datasetId || !user) return

      try {
        setIsLoading(true)

        // Load dataset metadata
        const datasetData = await getDatasetById(datasetId)
        setDataset(datasetData)

        // Get download URL
        const url = await getDatasetFileUrl(datasetData.file_path)
        setDownloadUrl(url)

        // Load dataset preview
        const previewData = await fetchDatasetDetails(datasetData.name)
        setPreview(previewData)

        // Simulate processing progress if dataset is still processing
        if (datasetData.status === "processing") {
          const interval = setInterval(() => {
            setProcessingProgress((prev) => {
              const newProgress = prev + Math.random() * 10
              if (newProgress >= 100) {
                clearInterval(interval)
                // Update dataset status to ready after processing completes
                setDataset((prevDataset) => (prevDataset ? { ...prevDataset, status: "ready" } : null))
                return 100
              }
              return newProgress
            })
          }, 1000)

          return () => clearInterval(interval)
        } else {
          setProcessingProgress(100)
        }
      } catch (error) {
        toast({
          title: "Error loading dataset",
          description: error instanceof Error ? error.message : "An unknown error occurred",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadDataset()
  }, [datasetId, user, toast])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  const handleDeleteDataset = async () => {
    if (!dataset) return

    try {
      setIsDeleting(true)
      await deleteDataset(dataset.id)

      toast({
        title: "Dataset deleted",
        description: `${dataset.name} has been successfully deleted.`,
      })

      router.push("/datasets")
    } catch (error) {
      toast({
        title: "Error deleting dataset",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
    }
  }

  const handleUseInDashboard = () => {
    router.push(`/dashboard?dataset=${dataset?.id}`)
  }

  const handleUseInExplainability = () => {
    router.push(`/explainability?dataset=${dataset?.id}`)
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center space-x-2">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-10 w-64" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 md:col-span-1" />
          <Skeleton className="h-40 md:col-span-2" />
          <Skeleton className="h-96 md:col-span-3" />
        </div>
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="container mx-auto py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Dataset not found or you don't have permission to view it.</AlertDescription>
        </Alert>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/datasets")}>
          <ChevronLeft className="mr-2 h-4 w-4" /> Back to Datasets
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon" onClick={() => router.push("/datasets")}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold">{dataset.name}</h1>
          <Badge
            variant={
              dataset.status === "ready" ? "default" : dataset.status === "processing" ? "secondary" : "destructive"
            }
          >
            {dataset.status}
          </Badge>
        </div>

        <div className="flex space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Dataset Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleUseInDashboard}>
                <Database className="mr-2 h-4 w-4" />
                Use in Dashboard
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleUseInExplainability}>
                <BarChart4 className="mr-2 h-4 w-4" />
                Analyze in Explainability
              </DropdownMenuItem>
              {downloadUrl && (
                <DropdownMenuItem onClick={() => window.open(downloadUrl, "_blank")}>
                  <Download className="mr-2 h-4 w-4" />
                  Download Dataset
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Dataset
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {dataset.status === "processing" && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Processing dataset...</span>
                <span>{Math.round(processingProgress)}%</span>
              </div>
              <Progress value={processingProgress} />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Dataset Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Category</dt>
                <dd className="flex items-center">
                  <Database className="mr-2 h-4 w-4" />
                  {dataset.category}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Type</dt>
                <dd className="flex items-center">
                  <FileType className="mr-2 h-4 w-4" />
                  <Badge variant="outline">{dataset.type}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Format</dt>
                <dd>
                  <Badge variant="outline">{dataset.file_format}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Created</dt>
                <dd className="flex items-center">
                  <Clock className="mr-2 h-4 w-4" />
                  {formatDate(dataset.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</dt>
                <dd>
                  <Badge
                    variant={
                      dataset.status === "ready"
                        ? "default"
                        : dataset.status === "processing"
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {dataset.status}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
          <CardFooter>
            {dataset.metadata && (
              <div className="w-full">
                <h3 className="text-sm font-medium mb-2">Additional Metadata</h3>
                <div className="text-xs bg-muted p-2 rounded-md">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(dataset.metadata, null, 2)}</pre>
                </div>
              </div>
            )}
          </CardFooter>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{dataset.description || "No description provided."}</p>

            {preview?.warnings && preview.warnings.length > 0 && (
              <div className="mt-4 space-y-2">
                <h3 className="font-medium">Warnings</h3>
                <ScrollArea className="h-[200px]">
                  {preview.warnings.map((warning, index) => (
                    <Alert
                      key={index}
                      variant={
                        warning.type === "error" ? "destructive" : "default"
                      }
                      className="mb-2"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>
                        {warning.type === "error" ? "Error" : "Warning"}
                      </AlertTitle>
                      <AlertDescription>{warning.message}</AlertDescription>
                    </Alert>
                  ))}
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Dataset Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="data">
              <TabsList>
                <TabsTrigger value="data" className="flex items-center">
                  <Table2 className="mr-2 h-4 w-4" /> Data
                </TabsTrigger>
                <TabsTrigger value="statistics" className="flex items-center">
                  <BarChart4 className="mr-2 h-4 w-4" /> Statistics
                </TabsTrigger>
              </TabsList>

              <TabsContent value="data" className="mt-4">
                {preview?.rows && preview.rows.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {preview.columns.map((column) => (
                            <TableHead key={column}>{column}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {preview.rows.slice(0, 10).map((row, rowIndex) => (
                          <TableRow key={rowIndex}>
                            {preview.columns.map((column) => (
                              <TableCell key={`${rowIndex}-${column}`}>
                                {row[column] !== null && row[column] !== undefined ? (
                                  String(row[column])
                                ) : (
                                  <span className="text-gray-400">null</span>
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {preview.rows.length > 10 && (
                      <p className="text-center text-sm text-gray-500 mt-4">Showing 10 of {preview.rows.length} rows</p>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-8 border border-dashed rounded-lg">
                    <p className="text-gray-500">No preview data available</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="statistics" className="mt-4">
                {preview?.statistics ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <StatCard title="Rows" value={preview.statistics.rowCount.toString()} />
                      <StatCard title="Columns" value={preview.statistics.columnCount.toString()} />
                      <StatCard
                        title="Missing Values"
                        value={Object.values(preview.statistics.missingValues)
                          .reduce((a, b) => a + b, 0)
                          .toString()}
                      />
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-medium">Column Summary</h3>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Column</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Missing</TableHead>
                              <TableHead>Unique</TableHead>
                              <TableHead>Min</TableHead>
                              <TableHead>Max</TableHead>
                              <TableHead>Mean</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {Object.entries(preview.statistics.summary).map(([column, summary]) => (
                              <TableRow key={column}>
                                <TableCell>{column}</TableCell>
                                <TableCell>{summary.type}</TableCell>
                                <TableCell>{summary.missing}</TableCell>
                                <TableCell>{summary.unique || "-"}</TableCell>
                                <TableCell>{summary.min !== undefined ? summary.min : "-"}</TableCell>
                                <TableCell>{summary.max !== undefined ? summary.max : "-"}</TableCell>
                                <TableCell>{summary.mean !== undefined ? summary.mean.toFixed(2) : "-"}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8 border border-dashed rounded-lg">
                    <p className="text-gray-500">No statistics available</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Dataset</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the dataset "{dataset.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteDataset} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface StatCardProps {
  title: string
  value: string
}

function StatCard({ title, value }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-gray-500">{title}</div>
      </CardContent>
    </Card>
  )
}
