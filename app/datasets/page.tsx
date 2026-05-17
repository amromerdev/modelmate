"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth-context"
import { getUserDatasets } from "@/services/supabase-storage"
import type { Dataset } from "@/types/dataset"
import { Database, FileType, Clock, Search } from "lucide-react"
import AuthGuard from "@/app/components/auth-guard"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function DatasetsPage() {
  return (
    <AuthGuard>
      <DatasetsList />
    </AuthGuard>
  )
}

function DatasetsList() {
  const router = useRouter()
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [filteredDatasets, setFilteredDatasets] = useState<Dataset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const { toast } = useToast()
  const { user } = useAuth()

  useEffect(() => {
    const loadDatasets = async () => {
      if (!user) return

      try {
        setIsLoading(true)
        const data = await getUserDatasets()
        setDatasets(data)
        setFilteredDatasets(data)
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

    loadDatasets()
  }, [user, toast])

  useEffect(() => {
    // Filter datasets based on search query and category
    let filtered = datasets

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (dataset) =>
          dataset.name.toLowerCase().includes(query) ||
          (dataset.description && dataset.description.toLowerCase().includes(query)),
      )
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((dataset) => dataset.category === categoryFilter)
    }

    setFilteredDatasets(filtered)
  }, [searchQuery, categoryFilter, datasets])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date)
  }

  const handleDatasetClick = (datasetId: string) => {
    router.push(`/datasets/${datasetId}`)
  }

  // Get unique categories for the filter
  const categories = ["all", ...Array.from(new Set(datasets.map((dataset) => dataset.category)))]

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Datasets</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search datasets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category === "all" ? "All Categories" : category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-4 w-1/3" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : filteredDatasets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDatasets.map((dataset) => (
            <Card
              key={dataset.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleDatasetClick(dataset.id)}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{dataset.name}</CardTitle>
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
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {dataset.description || "No description provided."}
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Database className="mr-1 h-3 w-3" />
                    {dataset.category}
                  </div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <FileType className="mr-1 h-3 w-3" />
                    {dataset.file_format ? dataset.file_format.toUpperCase() : 'N/A'}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-xs text-muted-foreground">
                <div className="flex items-center">
                  <Clock className="mr-1 h-3 w-3" />
                  {formatDate(dataset.created_at)}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 border border-dashed rounded-lg">
          <Database className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No datasets found</h3>
          <p className="text-sm text-muted-foreground mt-2">
            {datasets.length === 0
              ? "No datasets available"
              : "Try adjusting your search or filters"}
          </p>
        </div>
      )}
    </div>
  )
}
