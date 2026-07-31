import { getSupabase } from './supabase';
import { DatasetInfo } from '@/app/api/datasets/route';

// Pull the server-provided message out of a failed response so the real cause
// reaches the caller instead of a bare status line
async function extractErrorMessage(response: Response): Promise<string> {
  const body = await response.text().catch(() => "");

  if (body) {
    try {
      const parsed = JSON.parse(body);
      if (typeof parsed?.error === "string") return parsed.error;
      if (typeof parsed?.message === "string") return parsed.message;
    } catch {
      return body;
    }
    return body;
  }

  return response.statusText || `HTTP ${response.status}`;
}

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
  try {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      throw new Error('No active session');
    }

    const response = await fetch('/api/datasets', {
      headers: {
        'Authorization': `Bearer ${session.access_token}`
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch datasets: ${await extractErrorMessage(response)}`);
    }
    
    const data = await response.json();
    return data as Dataset[];
  } catch (error) {
    console.error('Error fetching datasets:', error);
    throw error;
  }
}

/**
 * Fetch a single dataset by ID
 */
export async function fetchDatasetById(id: string): Promise<Dataset> {
  try {
    const datasets = await fetchDatasets();
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      throw new Error(`Dataset with ID ${id} not found`);
    }
    
    return dataset;
  } catch (error) {
    console.error(`Error fetching dataset with ID ${id}:`, error);
    throw error;
  }
}

/**
 * Get a preview of the dataset (first few rows)
 */
export async function getDatasetPreview(dataset: Dataset, limit: number = 5): Promise<DatasetPreview> {
  try {
    const response = await fetch(`/api/datasets/preview?path=${encodeURIComponent(dataset.file_path)}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset preview: ${await extractErrorMessage(response)}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching dataset preview:", error);
    throw error;
  }
}

/**
 * Get statistics about the dataset
 */
export async function getDatasetStats(dataset: Dataset): Promise<DatasetStats> {
  try {
    const response = await fetch(`/api/datasets/stats?path=${encodeURIComponent(dataset.file_path)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset stats: ${await extractErrorMessage(response)}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Error fetching dataset stats:", error);
    throw error;
  }
}

/**
 * Get visualizations for the dataset
 */
export async function getDatasetVisualizations(dataset: Dataset): Promise<DatasetVisualization[]> {
  try {
    const response = await fetch(`/api/datasets/visualizations?filePath=${encodeURIComponent(dataset.file_path)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset visualizations: ${await extractErrorMessage(response)}`);
    }
    
    const data = await response.json();
    return data.visualizations;
  } catch (error) {
    console.error("Error fetching dataset visualizations:", error);
    throw error;
  }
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