import { getSupabase } from "./supabase"
import * as authAPI from "./auth-api"

// API base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

// Error handling
const handleApiError = (error: unknown): never => {
  console.error("API Error:", error)
  throw error
}

// Pull the server-provided message out of a failed response so the real cause
// reaches the caller instead of a bare status line
const extractErrorMessage = async (response: Response): Promise<string> => {
  const body = await response.text().catch(() => "")

  if (body) {
    try {
      const parsed = JSON.parse(body)
      if (typeof parsed?.error === "string") return parsed.error
      if (typeof parsed?.message === "string") return parsed.message
    } catch {
      return body
    }
    return body
  }

  return response.statusText || `HTTP ${response.status}`
}

// Types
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

export interface PreprocessingOptions {
  target_column: string
  test_size: number
  numeric_impute_strategy: string
  categorical_impute_strategy: string
  dataset_type: string
}

export interface TrainingOptions {
  model_name: string
}

// Dataset API functions
export const fetchDatasets = async () => {
  try {
    const response = await fetch(`${API_URL}/datasets`, {
      headers: {
        Authorization: `Bearer ${await getAuthToken()}`,
      },
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch datasets: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchDatasetPreview = async (datasetId: string) => {
  try {
    const response = await fetch(`${API_URL}/datasets/preview?id=${datasetId}`, {
      headers: {
        Authorization: `Bearer ${await getAuthToken()}`,
      },
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset preview: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchDatasetStats = async (datasetId: string) => {
  try {
    const response = await fetch(`${API_URL}/datasets/stats?id=${datasetId}`, {
      headers: {
        Authorization: `Bearer ${await getAuthToken()}`,
      },
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset stats: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchDatasetVisualizations = async (datasetId: string) => {
  try {
    const response = await fetch(`${API_URL}/datasets/visualizations?id=${datasetId}`, {
      headers: {
        Authorization: `Bearer ${await getAuthToken()}`,
      },
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset visualizations: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

// Preprocessing API functions
export const preprocessDataset = async (
  datasetName: string,
  preprocessingOptions: PreprocessingOptions,
  userId: string
) => {
  try {
    const response = await fetch(`${API_URL}/preprocess`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        dataset_name: datasetName,
        preprocessing_steps: preprocessingOptions,
        user_id: userId,
      }),
    })
    if (!response.ok) {
      throw new Error(`Failed to preprocess dataset: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

// Training API functions
export const trainModel = async (sessionId: string, trainingOptions: TrainingOptions, userId: string) => {
  try {
    const response = await fetch(`${API_URL}/train/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        session_id: sessionId,
        model_name: trainingOptions.model_name,
        user_id: userId,
      }),
    })
    if (!response.ok) {
      throw new Error(`Failed to train model: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

// Simple training API function (for easier debugging)
export const simpleTrainModel = async (sessionId: string, modelName: string, userId: string) => {
  try {
    const response = await fetch(`${API_URL}/simple-train`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        session_id: sessionId,
        model_name: modelName,
        user_id: userId,
      }),
    })
    if (!response.ok) {
      throw new Error(`Failed to train model: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

// Pipeline API functions
export const fetchPipelines = async (userId: string) => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")
    
    const { data, error } = await supabase
      .from('pipelines')
      .select(`
        id,
        name,
        user_id,
        session_id,
        model_name,
        model_type,
        evaluation_metrics,
        created_at,
        updated_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    // Transform the data to match the expected format
    return data.map((pipeline: any) => ({
      id: pipeline.id,
      name: pipeline.name,
      model: pipeline.model_name,
      dataset: pipeline.name.split(' on ')[1] || 'Unknown Dataset',
      date: pipeline.created_at,
      metrics: pipeline.evaluation_metrics,
      sessionId: pipeline.session_id
    }))
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchPipelineMetrics = async (pipelineId: string) => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")
    
    const { data, error } = await supabase
      .from('pipelines')
      .select(`
        id,
        evaluation_metrics
      `)
      .eq('id', pipelineId)
      .single()
    
    if (error) throw error
    
    return data.evaluation_metrics
  } catch (error) {
    return handleApiError(error)
  }
}

export const deletePipeline = async (pipelineId: string, userId: string) => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")
    
    const { error } = await supabase
      .from('pipelines')
      .delete()
      .eq('id', pipelineId)
      .eq('user_id', userId)
    
    if (error) throw error
    
    return { success: true }
  } catch (error) {
    return handleApiError(error)
  }
}

// Explainability API functions
export const fetchExplainabilityMethods = async () => {
  try {
    const response = await fetch(`${API_URL}/explain`, {
      headers: {
        Authorization: `Bearer ${await getAuthToken()}`,
      },
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch explainability methods: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchShapValues = async (pipelineId: string, sessionId: string, sampleCount: number = 10) => {
  try {
    const response = await fetch(`${API_URL}/explain/shap`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        pipeline_id: pipelineId,
        session_id: sessionId,
        sample_count: sampleCount,
      }),
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch SHAP values: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

export const fetchCounterfactuals = async (pipelineId: string, sessionId: string, instanceIndex: number = 0) => {
  try {
    const response = await fetch(`${API_URL}/explain/counterfactual`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        pipeline_id: pipelineId,
        session_id: sessionId,
        instance_index: instanceIndex,
      }),
    })
    if (!response.ok) {
      throw new Error(`Failed to fetch counterfactual examples: ${await extractErrorMessage(response)}`)
    }
    return response.json()
  } catch (error) {
    return handleApiError(error)
  }
}

// Helper functions for data transformation
export const handlePreprocessingResponse = (data: any) => {
  // Extract dataset type
  const datasetType = data.metadata.preprocessing_steps?.dataset_type || "classification"
  
  // Create scatter plot data for visualization
  const scatterData = {
    datasets: [
      {
        label: "Dataset Distribution",
        data: Array.from({ length: 50 }, () => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
        })),
        backgroundColor: "rgba(75, 192, 192, 0.6)",
      },
    ],
  }
  
  // Create feature importance data
  const featureImportance = {
    features: ['feature1', 'feature2', 'feature3', 'feature4', 'feature5'],
    importance: [0.35, 0.25, 0.18, 0.12, 0.1]
  }
  
  return {
    sessionId: data.session_id,
    scatterData,
    featureImportanceData: featureImportance,
    datasetType,
    featureCount: data.metadata.feature_names.length,
    sampleCount: data.metadata.feature_names.length,
  }
}

export const handleTrainingResponse = (data: any) => {
  // Create visualization data for the training curves
  const trainingVisualization = {
    labels: data.training_visualization.labels,
    datasets: [
      {
        label: "Training Loss",
        data: data.training_visualization.training_loss,
        borderColor: "rgb(75, 192, 192)",
        tension: 0.1,
      },
      {
        label: "Validation Loss",
        data: data.training_visualization.validation_loss,
        borderColor: "rgb(255, 99, 132)",
        tension: 0.1,
      },
    ],
  }
  
  // Create visualization data for evaluation metrics
  const metrics = data.evaluation.metrics
  const evaluationVisualization = {
    labels: Object.keys(metrics),
    datasets: [
      {
        data: Object.values(metrics),
        backgroundColor: [
          "rgba(255, 99, 132, 0.6)",
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
        ],
      },
    ],
  }
  
  // Create confusion matrix data if available
  let confusionMatrix = null
  if (data.evaluation.confusion_matrix) {
    confusionMatrix = {
      labels: ["Predicted Negative", "Predicted Positive"],
      datasets: [
        {
          label: "Actual Negative",
          data: data.evaluation.confusion_matrix[0],
          backgroundColor: "rgba(75, 192, 192, 0.6)",
        },
        {
          label: "Actual Positive",
          data: data.evaluation.confusion_matrix[1],
          backgroundColor: "rgba(255, 99, 132, 0.6)",
        },
      ],
    }
  }
  
  return {
    pipelineId: data.pipeline_id,
    trainingVisualization,
    evaluationVisualization,
    confusionMatrix,
    featureImportance: data.evaluation.feature_importance,
  }
}

// Authentication helper
const getAuthToken = async () => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token || ""
}

// AutoML API functions
export const runAutoML = async (sessionId: string, userId: string, options = {}) => {
  try {
    // Default parameters for TPOT
    const defaultParams = {
      generations: 5,
      population_size: 20, 
      max_time_mins: 3
    }
    
    // Merge default parameters with any provided options
    const params = { ...defaultParams, ...options }
    
    // Check if the backend server is reachable
    try {
      const healthCheck = await fetch(`${API_URL.replace('/api', '')}`, { 
        method: 'GET',
        signal: AbortSignal.timeout(2000)  // 2 second timeout
      });
      
      if (!healthCheck.ok) {
        console.warn('Backend server health check failed');
      }
    } catch (healthCheckError) {
      console.error('Backend server unreachable:', healthCheckError);
      throw new Error('Cannot connect to model training server. Please ensure the backend is running.');
    }
    
    // Try the direct endpoint first
    console.log(`Making AutoML request to ${API_URL}/direct-automl with sessionId ${sessionId}`);
    
    try {
      const response = await fetch(`${API_URL}/direct-automl`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await getAuthToken()}`,
        },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: userId,
          generations: params.generations,
          population_size: params.population_size,
          max_time_mins: params.max_time_mins
        }),
      });
      
      if (response.ok) {
        console.log("Direct AutoML endpoint succeeded");
        return response.json();
      } else {
        console.warn(`Direct AutoML endpoint failed with status: ${response.status}. Falling back to blueprint route.`);
      }
    } catch (directEndpointError) {
      console.warn("Error with direct AutoML endpoint, falling back to blueprint route:", directEndpointError);
    }
    
    // Fall back to the blueprint route
    console.log(`Falling back to AutoML blueprint route at ${API_URL}/automl with sessionId ${sessionId}`);
    
    const response = await fetch(`${API_URL}/automl`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${await getAuthToken()}`,
      },
      body: JSON.stringify({
        session_id: sessionId,
        user_id: userId,
        generations: params.generations,
        population_size: params.population_size,
        max_time_mins: params.max_time_mins
      }),
      credentials: 'include', // Add credentials for CORS
    })
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`AutoML API error: ${response.status} - ${errorText}`);
      throw new Error(`AutoML failed: ${response.status} - ${errorText || 'Unknown server error'}`);
    }
    
    // Parse the response and return the data
    return response.json();
  } catch (error) {
    // Better error message based on error type
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('Network error in runAutoML:', error);
      
      // Try to make a simple GET request to verify if the server is running
      try {
        const testResponse = await fetch(`${API_URL.replace('/api', '')}/api/datasets`, { 
          method: 'GET',
          signal: AbortSignal.timeout(1000)
        });
        
        if (testResponse.ok) {
          console.log('Could reach other endpoints, issue might be specific to /automl endpoint');
          throw new Error('Connection error with AutoML endpoint. Backend is running but AutoML service may have issues.');
        } else {
          console.log(`Test request failed with status: ${testResponse.status}`);
        }
      } catch (testError) {
        console.error('Diagnostic test also failed:', testError);
      }
      
      throw new Error('Could not connect to the AutoML server. Please check if the backend server is running on port 5000.');
    }
    
    // Handle potential CORS errors
    if (error instanceof DOMException && error.name === 'AbortError') {
      console.error('Request timed out:', error);
      throw new Error('Request to AutoML server timed out. The server might be overloaded or not responding.');
    }
    
    return handleApiError(error);
  }
}

// File upload function with progress tracking
export const uploadDataset = async (
  file: File,
  category: string,
  description: string,
  type: string,
  userId: string,
  onProgress?: (progress: number) => void,
): Promise<Dataset> => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")
  
  try {
    // First upload the file to Supabase Storage
    const fileName = `${userId}/${Date.now()}_${file.name}`
    const filePath = `datasets/${fileName}`
    
    const { error: uploadError } = await supabase.storage.from("datasets").upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    })
    
    if (uploadError) throw uploadError
    
    // Get the file format from the file extension
    const fileFormat = file.name.split(".").pop()?.toLowerCase() || "csv"
    
    // Then create a record in the datasets table
    const { data, error } = await supabase
      .from("datasets")
      .insert({
        name: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
        description,
        category,
        type,
        file_path: filePath,
        user_id: userId,
        is_custom: true,
        file_format: fileFormat,
        status: "processing", // Initial status
        metadata: {
          originalName: file.name,
          size: file.size,
          type: file.type,
          uploadedAt: new Date().toISOString(),
        },
      })
      .select()
      .single()
    
    if (error) throw error
    
    // Simulate processing (in a real app, this would be handled by a backend process)
    const datasetId = (data as { id: string }).id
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
    
    return data as unknown as Dataset
  } catch (error) {
    return handleApiError(error)
  }
}

// Group and export all API functions
export const api = {
  // Auth functions
  auth: {
    updatePassword: authAPI.updatePassword,
    deleteAccount: authAPI.deleteAccount,
  },
  // You can add more API function groups here
}
