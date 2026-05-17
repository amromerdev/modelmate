"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { fetchDatasetDetails } from "@/services/api"
import { AlertCircle, BarChart2, TableIcon, Info } from "lucide-react"
import type { DatasetPreview as DatasetPreviewType, DatasetWarning } from "@/types/dataset"

interface DatasetPreviewProps {
  datasetId: string
}

export function DatasetPreview({ datasetId }: DatasetPreviewProps) {
  const [preview, setPreview] = useState<DatasetPreviewType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("data")

  const { toast } = useToast()

  useEffect(() => {
    const loadDatasetPreview = async () => {
      if (!datasetId) return

      try {
        setIsLoading(true)
        setError(null)
        const data = await fetchDatasetDetails(datasetId)
        setPreview(data.preview)
      } catch (err) {
        console.error("Error loading dataset preview:", err)
        setError(err instanceof Error ? err.message : "Failed to load dataset preview")
        toast({
          title: "Error loading dataset preview",
          description: err instanceof Error ? err.message : "An unknown error occurred",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadDatasetPreview()
  }, [datasetId, toast])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-6 w-48" />
          </CardTitle>
          <CardDescription>
            <Skeleton className="h-4 w-64" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!preview) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Dataset Preview</CardTitle>
          <CardDescription>No preview available for this dataset.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dataset Preview</CardTitle>
        <CardDescription>
          {preview.statistics.rowCount.toLocaleString()} rows × {preview.statistics.columnCount.toLocaleString()}{" "}
          columns
        </CardDescription>
      </CardHeader>
      <CardContent>
        {preview.warnings && preview.warnings.length > 0 && (
          <div className="mb-4 space-y-2">
            {preview.warnings.map((warning: DatasetWarning, index) => (
              <Alert
                key={index}
                variant={warning.type === "error" ? "destructive" : warning.type === "warning" ? "default" : "info"}
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>
                  {warning.type === "error" ? "Error" : warning.type === "warning" ? "Warning" : "Information"}
                </AlertTitle>
                <AlertDescription>
                  {warning.column ? `${warning.column}: ${warning.message}` : warning.message}
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="data" className="flex items-center">
              <TableIcon className="mr-2 h-4 w-4" /> Data
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center">
              <BarChart2 className="mr-2 h-4 w-4" /> Statistics
            </TabsTrigger>
            <TabsTrigger value="info" className="flex items-center">
              <Info className="mr-2 h-4 w-4" /> Info
            </TabsTrigger>
          </TabsList>

          <TabsContent value="data" className="space-y-4">
            <div className="rounded-md border overflow-hidden">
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
                          <TableCell key={column}>
                            {row[column] === null || row[column] === undefined ? (
                              <span className="text-muted-foreground italic">null</span>
                            ) : (
                              String(row[column])
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            {preview.rows.length > 10 && (
              <p className="text-sm text-muted-foreground text-center">Showing 10 of {preview.rows.length} rows</p>
            )}
          </TabsContent>

          <TabsContent value="statistics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Column Types</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Numeric</span>
                      <span>{preview.statistics.numericColumns.length}</span>
                    </div>
                    <Progress
                      value={(preview.statistics.numericColumns.length / preview.statistics.columnCount) * 100}
                    />
                    <div className="flex justify-between">
                      <span>Categorical</span>
                      <span>{preview.statistics.categoricalColumns.length}</span>
                    </div>
                    <Progress
                      value={(preview.statistics.categoricalColumns.length / preview.statistics.columnCount) * 100}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Missing Values</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(preview.statistics.missingValues)
                      .filter(([_, count]) => count > 0)
                      .slice(0, 5)
                      .map(([column, count]) => (
                        <div key={column} className="flex justify-between">
                          <span>{column}</span>
                          <span>
                            {count} ({((count / preview.statistics.rowCount) * 100).toFixed(1)}%)
                          </span>
                        </div>
                      ))}
                    {Object.keys(preview.statistics.missingValues).filter(
                      (column) => preview.statistics.missingValues[column] > 0,
                    ).length > 5 && (
                      <p className="text-sm text-muted-foreground">
                        And{" "}
                        {Object.keys(preview.statistics.missingValues).filter(
                          (column) => preview.statistics.missingValues[column] > 0,
                        ).length - 5}{" "}
                        more columns with missing values
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Column Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-hidden">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Column</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Missing</TableHead>
                          <TableHead>Unique</TableHead>
                          <TableHead>Stats</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(preview.statistics.summary).map(([column, summary]) => (
                          <TableRow key={column}>
                            <TableCell>{column}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{summary.type}</Badge>
                            </TableCell>
                            <TableCell>
                              {summary.missing} ({((summary.missing / summary.count) * 100).toFixed(1)}%)
                            </TableCell>
                            <TableCell>{summary.unique || "N/A"}</TableCell>
                            <TableCell>
                              {summary.type === "numeric" ? (
                                <span>
                                  min: {summary.min?.toFixed(2)}, max: {summary.max?.toFixed(2)}, mean:{" "}
                                  {summary.mean?.toFixed(2)}
                                </span>
                              ) : (
                                <span>
                                  mode: {summary.mode ? String(summary.mode).substring(0, 20) : "N/A"}
                                  {summary.mode && String(summary.mode).length > 20 ? "..." : ""}
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-2">Dataset Information</h3>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="font-medium">Rows:</dt>
                    <dd>{preview.statistics.rowCount.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Columns:</dt>
                    <dd>{preview.statistics.columnCount.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Numeric Columns:</dt>
                    <dd>{preview.statistics.numericColumns.length}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Categorical Columns:</dt>
                    <dd>{preview.statistics.categoricalColumns.length}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Missing Values:</dt>
                    <dd>
                      {Object.values(preview.statistics.missingValues)
                        .reduce((a, b) => a + b, 0)
                        .toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="font-medium mb-2">Column Types</h3>
                <div className="flex flex-wrap gap-2">
                  {preview.columns.map((column) => (
                    <Badge key={column} variant="outline">
                      {column}: {preview.statistics.summary[column]?.type || "unknown"}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
