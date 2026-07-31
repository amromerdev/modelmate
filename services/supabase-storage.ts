import { getSupabase } from "./supabase"
import type { Dataset, DatasetType } from "@/types/dataset"

// Get all datasets for the current user
export const getUserDatasets = async (): Promise<Dataset[]> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  const { data, error } = await supabase.from("datasets").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data as Dataset[]
}

// Get a dataset by ID
export const getDatasetById = async (id: string): Promise<Dataset> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  const { data, error } = await supabase.from("datasets").select("*").eq("id", id).single()

  if (error) throw error
  return data as Dataset
}

// Upload a dataset file to Supabase Storage
export const uploadDatasetFile = async (
  file: File,
  userId: string,
  onProgress?: (progress: number) => void,
): Promise<{ path: string; fileFormat: string }> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  // Generate a unique file path
  const fileName = `${userId}/${Date.now()}_${file.name}`
  const filePath = `datasets/${fileName}`

  // Upload the file
  const { error } = await supabase.storage.from("datasets").upload(filePath, file, {
    cacheControl: "3600",
    upsert: false,
    onUploadProgress: (progress) => {
      if (onProgress) {
        const percent = (progress.loaded / progress.total) * 100
        onProgress(percent)
      }
    },
  })

  if (error) throw error

  // Get the file format from the file extension
  const fileFormat = file.name.split(".").pop()?.toLowerCase() || "csv"

  return { path: filePath, fileFormat }
}

// Create a dataset record in the database
export const createDataset = async (
  options: {
    name: string
    description: string
    category: string
    type: DatasetType
    file: File
  },
  filePath: string,
  userId: string,
): Promise<Dataset> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  const { data, error } = await supabase
    .from("datasets")
    .insert({
      name: options.name,
      description: options.description,
      category: options.category,
      type: options.type,
      file_path: filePath,
      user_id: userId,
      is_custom: true,
      file_format: options.file.name.split(".").pop()?.toLowerCase() || "csv",
      status: "processing", // Initial status
      metadata: {
        originalName: options.name,
        size: options.file.size,
        type: options.file.type,
        uploadedAt: new Date().toISOString(),
      },
    })
    .select()
    .single()

  if (error) throw error

  // Simulate processing (in a real app, this would be handled by a backend process)
  const datasetId = data.id as string
  setTimeout(() => {
    supabase
      .from("datasets")
      .update({ status: "ready" })
      .eq("id", datasetId)
      .then(({ error: statusError }) => {
        if (statusError) {
          console.error(`Failed to mark dataset ${datasetId} as ready:`, statusError)
        }
      })
  }, 5000)

  return data as Dataset
}

// Get dataset file URL
export const getDatasetFileUrl = async (filePath: string): Promise<string> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  const { data } = await supabase.storage.from("datasets").getPublicUrl(filePath)
  return data.publicUrl
}

// Delete a dataset
export const deleteDataset = async (datasetId: string): Promise<void> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")

  // First, get the dataset to retrieve the file path
  const { data: dataset, error: datasetError } = await supabase
    .from("datasets")
    .select("file_path")
    .eq("id", datasetId)
    .single()

  if (datasetError) throw datasetError

  // Then, delete the file from storage
  const { error: storageError } = await supabase.storage.from("datasets").remove([dataset.file_path])

  if (storageError) throw storageError

  // Finally, delete the dataset record from the database
  const { error: dbError } = await supabase.from("datasets").delete().eq("id", datasetId)

  if (dbError) throw dbError
}
