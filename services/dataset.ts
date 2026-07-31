import { fetchJson } from './http';
import { DatasetInfo } from '@/app/api/datasets/route';

export interface Dataset extends DatasetInfo {
  user_id?: string;
  is_custom?: boolean;
  file_format?: string;
  status?: string;
  metadata?: Record<string, any>;
}

export interface DatasetPreview {
  columns: string[];
  rows: any[];
  totalRows: number;
}

export interface DatasetStats {
  numericStats: {
    [column: string]: {
      mean: number;
      median: number;
      min: number;
      max: number;
      std: number;
    };
  };
  categoricalStats: {
    [column: string]: {
      uniqueValues: number;
      topValues: { value: string; count: number }[];
    };
  };
  missingValues: {
    [column: string]: number;
  };
}

export interface DatasetVisualization {
  type: 'bar' | 'scatter' | 'line' | 'pie';
  data: any;
  options: any;
}

/**
 * Fetch all datasets from the API
 */
export async function fetchDatasets(): Promise<Dataset[]> {
  return fetchJson<Dataset[]>('/api/datasets', 'Failed to fetch datasets');
}

/**
 * Fetch a single dataset by ID
 */
export async function fetchDatasetById(id: string): Promise<Dataset> {
  const datasets = await fetchDatasets();
  const dataset = datasets.find(d => d.id === id);

  if (!dataset) {
    throw new Error(`Dataset with ID ${id} not found`);
  }

  return dataset;
}

/**
 * Get a preview of the dataset (first few rows)
 */
export async function getDatasetPreview(dataset: Dataset, limit: number = 5): Promise<DatasetPreview> {
  return fetchJson<DatasetPreview>(
    `/api/datasets/preview?path=${encodeURIComponent(dataset.file_path)}&limit=${limit}`,
    'Failed to fetch dataset preview',
    { auth: false },
  );
}

/**
 * Get statistics about the dataset
 */
export async function getDatasetStats(dataset: Dataset): Promise<DatasetStats> {
  return fetchJson<DatasetStats>(
    `/api/datasets/stats?path=${encodeURIComponent(dataset.file_path)}`,
    'Failed to fetch dataset stats',
    { auth: false },
  );
}

/**
 * Get visualizations for the dataset
 */
export async function getDatasetVisualizations(dataset: Dataset): Promise<DatasetVisualization[]> {
  const data = await fetchJson<{ visualizations: DatasetVisualization[] }>(
    `/api/datasets/visualizations?filePath=${encodeURIComponent(dataset.file_path)}`,
    'Failed to fetch dataset visualizations',
    { auth: false },
  );
  return data.visualizations;
}

/**
 * Group datasets by category
 */
export function groupDatasetsByCategory(datasets: Dataset[]): Record<string, Dataset[]> {
  return datasets.reduce((acc, dataset) => {
    if (!acc[dataset.category]) {
      acc[dataset.category] = [];
    }
    acc[dataset.category].push(dataset);
    return acc;
  }, {} as Record<string, Dataset[]>);
} 