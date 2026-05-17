export interface Dataset {
  id: string
  name: string
  description: string
  category: string
  type: DatasetType
  file_path: string
  user_id: string
  is_custom: boolean
  file_format: FileFormat
  status: DatasetStatus
  created_at: string
  updated_at: string
  metadata?: Record<string, any>
}

export type DatasetType =
  | "classification"
  | "regression"
  | "clustering"
  | "time series"
  | "nlp"
  | "image classification"

export type FileFormat = "csv" | "json" | "parquet" | "excel" | "xlsx" | "xls"

export type DatasetStatus = "processing" | "ready" | "error"

export interface DatasetPreview {
  columns: string[]
  rows: Record<string, any>[]
  statistics: DatasetStatistics
  warnings: DatasetWarning[]
}

export interface DatasetStatistics {
  rowCount: number
  columnCount: number
  numericColumns: string[]
  categoricalColumns: string[]
  missingValues: Record<string, number>
  correlations?: Record<string, Record<string, number>>
  summary: Record<string, ColumnSummary>
}

export interface ColumnSummary {
  type: string
  count: number
  missing: number
  unique?: number
  mean?: number
  std?: number
  min?: number
  max?: number
  mode?: any
  categories?: string[]
  categoryFrequencies?: Record<string, number>
}

export interface DatasetWarning {
  type: "info" | "warning" | "error"
  message: string
  column?: string
  details?: string
}

export interface DatasetUploadOptions {
  name: string
  description: string
  category: string
  type: DatasetType
  fileFormat: FileFormat
}
