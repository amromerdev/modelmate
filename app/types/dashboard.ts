import { ChartData as ChartJSData, ChartOptions, ScriptableContext, ChartTypeRegistry } from 'chart.js'

export interface Dataset {
  id: string
  name: string
  description: string
  category: string
  type: string
  file_path: string
  created_at: string
  updated_at: string
}

export interface DatasetGroups {
  [key: string]: Dataset[]
}

export interface Model {
  name: string
  suitableFor: string[]
}

export interface User {
  name: string
  email?: string
}

export interface DataPreviewRow {
  id: number
  [key: string]: number | string
}

export interface Alert {
  type: "warning" | "info" | "error" | "success"
  message: string
}

export interface ChartDataset {
  label: string
  data: number[] | { x: number; y: number }[]
  backgroundColor?: string | string[]
  borderColor?: string | string[]
  borderWidth?: number
  type?: keyof ChartTypeRegistry
  pointRadius?: number
  pointHoverRadius?: number
  fill?: boolean
  tension?: number
}

export type ChartData = {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string
    borderWidth?: number
    fill?: boolean
    tension?: number
  }[]
  roc?: ChartData
}

export interface ExtendedChartOptions {
  responsive?: boolean
  maintainAspectRatio?: boolean
  plugins?: {
    zoom?: any
    legend?: {
      position?: 'top' | 'left' | 'bottom' | 'right'
      align?: 'start' | 'center' | 'end'
    }
    [key: string]: any
  }
  scales?: {
    [key: string]: any
  }
}

export interface ChartVisualization {
  labels: string[]
  datasets: ChartDataset[]
}

export interface ModelRun {
  id: number
  model: string
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  auc?: number
}

export interface Pipeline {
  id: string
  name: string
  dataset: string
  model: string
  date: string
  metrics?: {
    accuracy?: number
    precision?: number
    recall?: number
    f1?: number
    auc?: number
    [key: string]: any
  }
}

export interface PipelineHistoryProps {
  pipelines: Pipeline[]
}

export interface DatasetSelectorProps {
  datasets: DatasetGroups
  onSelect: (dataset: string) => void
}

export interface AutoMLProps {
  dataset: string
  onSelectBestModel: (bestModel: { model: string; accuracy: number; f1: number }) => void
}

export interface BeginnerGuidanceProps {
  title: string
  description: string
  keyPoints: string[]
  examples: string[]
}

export interface ModelSelectorProps {
  selectedDatasetType?: string
  onSelectModel: (model: string) => void
  selectedModel: string
} 