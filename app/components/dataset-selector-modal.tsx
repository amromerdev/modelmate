"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth-context"
import { getUserDatasets } from "@/services/supabase-storage"
import { DatasetUpload } from "./dataset-upload"
import { Search, Database, FileType, Plus } from "lucide-react"
import type { Dataset } from "@/types/dataset"

interface DatasetSelectorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (dataset: Dataset) => void
}

export function DatasetSelectorModal({ open, onOpenChange, onSelect }: DatasetSelectorModalProps) {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [filteredDatasets, setFilteredDatasets] = useState<Dataset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<"browse" | "upload">("browse")

  const { toast } = useToast()
  const { user } = useAuth()

  useEffect(() => {
    const loadDatasets = async () => {
      if (!user || !open) return

      try {
        setIsLoading(true)
        const data = await getUserDatasets()

        // Filter out datasets that are not ready
        const readyDatasets = data.filter((dataset) => dataset.status === "ready")

        setDatasets(readyDatasets)
        setFilteredDatasets(readyDatasets)
      } catch (error) {
        toast({
          title: "Error loading datasets",
          description: error instanceof Error ? error.message : "An unknown error occurred",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (open) {
      loadDatasets()
    }
  }, [user, toast, open])

  useEffect(() => {
    // Filter datasets based on search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const filtered = datasets.filter(
        (dataset) =>
          dataset.name.toLowerCase().includes(query) ||
          dataset.description.toLowerCase().includes(query) ||
          dataset.category.toLowerCase().includes(query) ||
          dataset.type.toLowerCase().includes(query),
      )
      setFilteredDatasets(filtered)
    } else {
      setFilteredDatasets(datasets)
    }
  }, [searchQuery, datasets])

  const handleDatasetUploadSuccess = (newDataset: Dataset) => {
    setDatasets((prev) => [newDataset, ...prev])
    setActiveTab("browse")
    toast({
      title: "Dataset uploaded",
      description: "Your dataset is being processed and will be available soon.",
    })
  }

  const handleSelectDataset = (dataset: Dataset) => {
    onSelect(dataset)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Dataset</DialogTitle>
          <DialogDescription>
            Choose a dataset to use for your machine learning model or upload a new one.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "browse" | "upload")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="browse">Browse Datasets</TabsTrigger>
            <TabsTrigger value="upload">Upload New Dataset</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-4">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search datasets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredDatasets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-2">
                {filteredDatasets.map((dataset) => (
                  <Card
                    key={dataset.id}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => handleSelectDataset(dataset)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium">{dataset.name}</h3>
                        <Badge variant="outline">{dataset.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {dataset.description || "No description provided."}
                      </p>
                      <div className="flex items-center mt-2 text-xs text-muted-foreground">
                        <Database className="h-3 w-3 mr-1" />
                        <span>{dataset.category}</span>
                        <span className="mx-2">•</span>
                        <FileType className="h-3 w-3 mr-1" />
                        <span>{dataset.file_format.toUpperCase()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 border border-dashed rounded-lg">
                <Database className="h-8 w-8 mx-auto text-muted-foreground" />
                <h3 className="mt-2 font-medium">No datasets found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {datasets.length === 0
                    ? "Upload your first dataset to get started"
                    : "Try adjusting your search query"}
                </p>
                <Button className="mt-4" onClick={() => setActiveTab("upload")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Dataset
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upload">
            <DatasetUpload onSuccess={handleDatasetUploadSuccess} onCancel={() => setActiveTab("browse")} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
