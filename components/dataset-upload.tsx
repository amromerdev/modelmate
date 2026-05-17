"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/app/auth/auth-context"
import { uploadDatasetFile, createDataset } from "@/services/supabase-storage"
import type { Dataset } from "@/types/dataset"
import { Upload, FileType, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface DatasetUploadProps {
  onSuccess?: (dataset: Dataset) => void
}

export function DatasetUpload({ onSuccess }: DatasetUploadProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [type, setType] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { toast } = useToast()
  const { user } = useAuth()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]

      // Check file size (limit to 50MB)
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 50MB",
          variant: "destructive",
        })
        return
      }

      // Check file type
      const fileExt = selectedFile.name.split(".").pop()?.toLowerCase()
      const allowedExtensions = ["csv", "json", "xlsx", "xls", "txt"]

      if (!fileExt || !allowedExtensions.includes(fileExt)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV, JSON, Excel, or TXT file",
          variant: "destructive",
        })
        return
      }

      setFile(selectedFile)

      // Auto-fill name if empty
      if (!name) {
        setName(selectedFile.name.split(".")[0])
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]

      // Check file size (limit to 50MB)
      if (droppedFile.size > 50 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 50MB",
          variant: "destructive",
        })
        return
      }

      // Check file type
      const fileExt = droppedFile.name.split(".").pop()?.toLowerCase()
      const allowedExtensions = ["csv", "json", "xlsx", "xls", "txt"]

      if (!fileExt || !allowedExtensions.includes(fileExt)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a CSV, JSON, Excel, or TXT file",
          variant: "destructive",
        })
        return
      }

      setFile(droppedFile)

      // Auto-fill name if empty
      if (!name) {
        setName(droppedFile.name.split(".")[0])
      }
    }
  }

  const clearFile = () => {
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to upload datasets",
        variant: "destructive",
      })
      return
    }

    if (!name || !category || !type || !file) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      setIsUploading(true)

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const increment = Math.random() * 10
          return prev + increment > 90 ? 90 : prev + increment
        })
      }, 300)

      // Upload file to Supabase Storage
      const { path } = await uploadDatasetFile(file, user.id)

      // Create dataset record in database
      const dataset = await createDataset(
        {
          name,
          description,
          category,
          type,
          file,
        },
        path,
        user.id,
      )

      clearInterval(progressInterval)
      setUploadProgress(100)

      // Call success callback
      if (onSuccess) {
        onSuccess(dataset)
      }

      // Reset form
      setName("")
      setDescription("")
      setCategory("")
      setType("")
      setFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Dataset Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter dataset name"
          disabled={isUploading}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter a brief description of the dataset"
          disabled={isUploading}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select value={category} onValueChange={setCategory} disabled={isUploading} required>
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tabular">Tabular</SelectItem>
              <SelectItem value="time-series">Time Series</SelectItem>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Dataset Type *</Label>
          <Select value={type} onValueChange={setType} disabled={isUploading} required>
            <SelectTrigger id="type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="classification">Classification</SelectItem>
              <SelectItem value="regression">Regression</SelectItem>
              <SelectItem value="clustering">Clustering</SelectItem>
              <SelectItem value="forecasting">Forecasting</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Dataset File *</Label>
        {file ? (
          <div className="flex items-center justify-between p-2 border rounded-md">
            <div className="flex items-center">
              <FileType className="h-5 w-5 mr-2 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={clearFile} disabled={isUploading}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div
            className="border-2 border-dashed rounded-md p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="mt-2 text-sm font-medium">Drag and drop your file here or click to browse</p>
            <p className="mt-1 text-xs text-muted-foreground">Supports CSV, JSON, Excel, and TXT files up to 50MB</p>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".csv,.json,.xlsx,.xls,.txt"
              disabled={isUploading}
            />
          </div>
        )}
      </div>

      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span>Uploading...</span>
            <span>{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} />
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isUploading || !name || !category || !type || !file}>
          {isUploading ? "Uploading..." : "Upload Dataset"}
        </Button>
      </div>
    </form>
  )
}
