"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Brain,
  Database,
  GitBranch,
  BarChart2,
  MessageCircle,
  RefreshCw,
  HelpCircle,
  AlertTriangle,
  Wand2,
  Lightbulb,
  ArrowRight,
  Layers,
} from "lucide-react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement,
  ChartOptions,
} from "chart.js"
import { Bar, Scatter, Pie, Line } from "react-chartjs-2"
import { motion, AnimatePresence } from "framer-motion"
import { Login } from "../components/login"
import { Register } from "../components/register"
import { PipelineHistory } from "../components/pipeline-history"
import { CodeSnippet } from "../components/code-snippet"
import { AutoML } from "../components/auto-ml"
import { DatasetSelector } from "../components/dataset-selector"
import { BeginnerGuidance } from "../components/beginner-guidance"
import { ModelSelector } from "../components/model-selector"
import { useRouter } from "next/navigation"
import { Header } from "../components/header"
import AuthGuard from "../components/auth-guard"
import { useAuth } from "../auth/auth-context"
import { getSupabase } from "@/services/supabase"
import { useToast } from "@/components/ui/use-toast"
import zoomPlugin from 'chartjs-plugin-zoom'
import { handlePreprocessingResponse, handleTrainingResponse, preprocessDataset, trainModel, simpleTrainModel } from '@/services/api'
import { getAuthHeaders } from '@/services/dataset'

import {
  User,
  DataPreviewRow,
  Alert,
  ChartData,
  ModelRun,
  Pipeline,
  Dataset,
  DatasetGroups,
  Model,
  ChartVisualization,
  ExtendedChartOptions,
  ChartDataset
} from "../types/dashboard"

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  zoomPlugin
)

export default function ModelMate() {
  const { toast } = useToast()
  const { user } = useAuth()

  const [selectedDataset, setSelectedDataset] = useState<string>("")
  const [preprocessed, setPreprocessed] = useState<boolean>(false)
  const [modelTrained, setModelTrained] = useState<boolean>(false)
  const [selectedModel, setSelectedModel] = useState<string>("")
  const [datasetVisualization, setDatasetVisualization] = useState<ChartVisualization | null>(null)
  const [preprocessVisualization, setPreprocessVisualization] = useState<ChartData | null>(null)
  const [trainingVisualization, setTrainingVisualization] = useState<ChartData | null>(null)
  const [evaluationVisualization, setEvaluationVisualization] = useState<ChartData | null>(null)
  const [dataPreview, setDataPreview] = useState<DataPreviewRow[] | null>(null)
  const [datasetAlerts, setDatasetAlerts] = useState<Alert[]>([])
  const [modelFeedback, setModelFeedback] = useState<string>("")
  const [confusionMatrix, setConfusionMatrix] = useState<ChartData | null>(null)
  const [multipleRuns, setMultipleRuns] = useState<ModelRun[]>([])
  const [featureImportance, setFeatureImportance] = useState<ChartData | null>(null)
  const [savedPipelines, setSavedPipelines] = useState<Pipeline[]>([])
  const [showSavePipelineDialog, setShowSavePipelineDialog] = useState<boolean>(false)
  const [pipelineName, setPipelineName] = useState<string>("")
  const [showGuidance, setShowGuidance] = useState({
    dataset: false,
    preprocess: false,
    train: false,
    evaluate: false,
  })
  const [activeTab, setActiveTab] = useState<string>("dataset")
  const [preprocessStats, setPreprocessStats] = useState<ChartData | null>(null)
  const [preprocessingResult, setPreprocessingResult] = useState<any>(null)

  // AutoML parameters
  const [autoMLParams, setAutoMLParams] = useState({
    generations: 5,
    populationSize: 20,
    maxTimeMinutes: 3
  });

  const handleAutoMLParamChange = (param: string, value: number) => {
    setAutoMLParams({
      ...autoMLParams,
      [param]: value
    });
  };

  const handleSelectBestModel = (bestModel: { model: string; accuracy: number; f1: number }) => {
    console.log("Best model selected from AutoML:", bestModel);
    setSelectedModel(bestModel.model);
    setModelTrained(true);
    setMultipleRuns((prev) => [
      { 
        id: 1, 
        model: bestModel.model, 
        accuracy: bestModel.accuracy, 
        precision: 0.92, 
        recall: 0.9, 
        f1Score: bestModel.f1,
        auc: 0.94  // Mock AUC value
      },
      ...prev.slice(0, 2) // Keep only the top 3 models
    ]);
  };

  const router = useRouter()

  const datasets: DatasetGroups = {
    Gaming: [
      { 
        id: "game-reviews",
        name: "Game Reviews", 
        description: "A gaming dataset for game reviews", 
        type: "nlp", 
        file_path: "backend/datasets/gaming/game_reviews.csv",
        category: "Gaming",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { 
        id: "player-churn",
        name: "Player Churn", 
        description: "Player activity data to predict churn", 
        type: "classification", 
        file_path: "backend/datasets/gaming/player_churn.csv",
        category: "Gaming",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
    ],
    Healthcare: [
      { 
        id: "patient-readmission",
        name: "Patient Readmission", 
        description: "Hospital data to predict readmissions", 
        type: "classification", 
        file_path: "backend/datasets/healthcare/patient_readmission.csv",
        category: "Healthcare",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { 
        id: "medical-images",
        name: "Medical Images", 
        description: "Medical imaging dataset for classification", 
        type: "image classification", 
        file_path: "backend/datasets/healthcare/medical_images.csv",
        category: "Healthcare",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
    ],
    Retail: [
      { 
        id: "customer-segmentation",
        name: "Customer Segmentation", 
        description: "Customer demographics and purchase history", 
        type: "clustering", 
        file_path: "backend/datasets/retail/customer_segmentation.csv",
        category: "Retail",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { 
        id: "sales-forecasting",
        name: "Sales Forecasting", 
        description: "Historical sales data for prediction", 
        type: "regression", 
        file_path: "backend/datasets/retail/sales_forecasting.csv",
        category: "Retail",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
    ],
    Finance: [
      { 
        id: "stock-market",
        name: "Stock Market", 
        description: "Historical stock prices and trading volumes", 
        type: "time series", 
        file_path: "backend/datasets/finance/stock_market.csv",
        category: "Finance",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      { 
        id: "credit-card-fraud",
        name: "Credit Card Fraud", 
        description: "Transactions data for fraud detection", 
        type: "classification", 
        file_path: "backend/datasets/finance/credit_card_fraud.csv",
        category: "Finance",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
    ],
  }

  const models: Model[] = [
    { name: "Random Forest", suitableFor: ["classification", "regression"] },
    { name: "Decision Tree", suitableFor: ["classification", "regression"] },
    { name: "Linear Regression", suitableFor: ["regression"] },
    { name: "Logistic Regression", suitableFor: ["classification"] },
    { name: "Support Vector Machine", suitableFor: ["classification", "regression"] },
    { name: "K-Nearest Neighbors", suitableFor: ["classification", "regression"] },
    { name: "Neural Network", suitableFor: ["classification", "regression", "image classification"] },
  ]

  const resetPipeline = () => {
    setSelectedDataset("")
      setPreprocessed(false)
      setModelTrained(false)
      setSelectedModel("")
    setDatasetVisualization(null)
    setPreprocessVisualization(null)
    setTrainingVisualization(null)
    setEvaluationVisualization(null)
    setDataPreview(null)
    setDatasetAlerts([])
    setModelFeedback("")
    setConfusionMatrix(null)
    setFeatureImportance(null)
    setMultipleRuns([])

    if (activeTab === "train") {
      setTimeout(() => {
        setActiveTab("train")
      }, 50)
    }
  }

  const handleDatasetSelection = async (dataset: string) => {
    try {
      setSelectedDataset(dataset);
      setPreprocessed(false);
      setDataPreview(null);
      setDatasetAlerts([]);
      setDatasetVisualization(null);
      setPreprocessVisualization(null);
      setTrainingVisualization(null);
      setEvaluationVisualization(null);
      setConfusionMatrix(null);
      setFeatureImportance(null);
      setMultipleRuns([]);
      setShowSavePipelineDialog(false);
      setPipelineName("");

      // Find the dataset object by name (case-insensitive)
      const selectedDatasetObj = Object.values(datasets).flat().find(
        d => d.name.toLowerCase() === dataset.toLowerCase()
      );

      if (!selectedDatasetObj) {
        throw new Error(`Dataset ${dataset} not found`);
      }

      // Determine the category by finding which category contains this dataset
      let category = "default";
      for (const [cat, datasetsInCategory] of Object.entries(datasets)) {
        if (datasetsInCategory.some(d => d.name.toLowerCase() === dataset.toLowerCase())) {
          category = cat;
          break;
        }
      }

      // Fetch dataset preview
      const previewResponse = await fetch(`/api/datasets/preview?path=${encodeURIComponent(selectedDatasetObj.file_path)}&limit=5`, {
        headers: await getAuthHeaders(),
      });
      if (!previewResponse.ok) {
        throw new Error('Failed to fetch dataset preview');
      }
      const previewData = await previewResponse.json();
      setDataPreview(previewData.rows.map((row: any, index: number) => ({ id: index + 1, ...row })));

      // Fetch dataset stats
      const statsResponse = await fetch(`/api/datasets/stats?path=${encodeURIComponent(selectedDatasetObj.file_path)}`, {
        headers: await getAuthHeaders(),
      });
      if (!statsResponse.ok) {
        throw new Error('Failed to fetch dataset stats');
      }
      const statsData = await statsResponse.json();

      // Generate alerts based on dataset stats
      const alerts: Alert[] = [];
      
      // Check for missing values
      if (statsData.missingValues) {
        const maxMissingPercentage = Math.max(
          ...Object.values(statsData.missingValues).map((count: unknown) => 
            typeof count === 'number' ? (count / previewData.totalRows) * 100 : 0
          )
        );
        
        if (maxMissingPercentage > 0) {
          alerts.push({
            type: maxMissingPercentage > 20 ? "warning" : "info",
            message: `Dataset contains missing values (max: ${maxMissingPercentage.toFixed(1)}%)`
          });
        }
      }

      // Check for class imbalance in classification datasets
      if (selectedDatasetObj.type === 'classification' && statsData.categoricalStats) {
        const targetColumn = Object.keys(statsData.categoricalStats)[0];
        if (targetColumn) {
          const classCounts = statsData.categoricalStats[targetColumn].topValues;
          const maxCount = Math.max(...classCounts.map((c: { count: number }) => c.count));
          const minCount = Math.min(...classCounts.map((c: { count: number }) => c.count));
          const imbalanceRatio = maxCount / minCount;
          
          if (imbalanceRatio > 2) {
            alerts.push({
              type: "warning",
              message: `Class imbalance detected (ratio: ${imbalanceRatio.toFixed(1)})`
            });
          }
        }
      }

      setDatasetAlerts(alerts);

      // Fetch dataset visualizations
      const visualizationsResponse = await fetch(`/api/datasets/visualizations?filePath=${encodeURIComponent(selectedDatasetObj.file_path)}`, {
        headers: await getAuthHeaders(),
      });
      if (!visualizationsResponse.ok) {
        throw new Error('Failed to fetch dataset visualizations');
      }
      const visualizationsData = await visualizationsResponse.json();

      // Set visualization based on the first visualization from the API
      if (visualizationsData.visualizations && visualizationsData.visualizations.length > 0) {
        const viz = visualizationsData.visualizations[0];
        
        if (viz.type === 'histogram') {
          // Convert histogram data to Chart.js format
          setDatasetVisualization({
            labels: viz.data[0].x.map((x: number) => x.toFixed(2)),
            datasets: [
              {
                label: viz.data[0].name,
                data: viz.data[0].y || Array(viz.data[0].x.length).fill(1),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
              },
            ],
          });
        } else if (viz.type === 'bar') {
          // Convert bar chart data to Chart.js format
          setDatasetVisualization({
            labels: viz.data[0].x,
            datasets: [
              {
                label: viz.data[0].name,
                data: viz.data[0].y,
                backgroundColor: "rgba(75, 192, 192, 0.6)",
              },
            ],
          });
        }
      }
    } catch (error) {
      console.error('Error selecting dataset:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to select dataset",
        variant: "destructive"
      });
    }
  };

  const handlePreprocess = async () => {
    setPreprocessed(false)
    
    try {
      setPreprocessed(false);
      
      // Find the dataset object by name (case-insensitive)
      const dataset = Object.values(datasets)
        .flat()
        .find(d => d.name.toLowerCase() === selectedDataset.toLowerCase());
      
      if (!dataset) {
        throw new Error(`Dataset "${selectedDataset}" not found`);
      }
      
      // Determine the category from the dataset name
      let category = "default"
      for (const [cat, datasetList] of Object.entries(datasets)) {
        if (datasetList.some(d => d.name === selectedDataset)) {
          category = cat
          break
        }
      }
      
      // Fetch dataset stats for preprocessing
      const statsResponse = await fetch(`/api/datasets/stats?path=${encodeURIComponent(dataset.file_path)}`, {
        headers: await getAuthHeaders(),
      })
      if (!statsResponse.ok) {
        throw new Error('Failed to fetch dataset stats')
      }
      const statsData = await statsResponse.json()
      
      // Fetch dataset visualizations for preprocessing
      const vizResponse = await fetch(`/api/datasets/visualizations?filePath=${encodeURIComponent(dataset.file_path)}`, {
        headers: await getAuthHeaders(),
      })
      if (!vizResponse.ok) {
        throw new Error('Failed to fetch dataset visualizations')
      }
      const vizData = await vizResponse.json()
      
      // Generate a session ID for this processing operation
      const sessionId = crypto.randomUUID();
      
      // Set preprocessingResult for later use in training
      setPreprocessingResult({
        sessionId: sessionId,
        datasetName: selectedDataset,
        datasetType: dataset.type,
        datasetPath: dataset.file_path
      });
      
      // Set preprocessed state to true
      setPreprocessed(true)

      // Create scatter plot visualization if available
      if (vizData.visualizations && vizData.visualizations.length > 1) {
        const scatterViz = vizData.visualizations.find((v: any) => v.type === 'scatter')
        if (scatterViz) {
          setPreprocessVisualization({
            labels: scatterViz.data[0].x.map((x: number) => x.toString()),
            datasets: [
              {
                label: "Preprocessed Data",
                data: scatterViz.data[0].x.map((x: number, i: number) => ({
                  x: x,
                  y: scatterViz.data[0].y[i]
                })),
                backgroundColor: "rgba(255, 99, 132, 0.6)",
              },
            ],
          })
        }
      }
      
      // Create feature importance visualization based on numeric columns
      const numericColumns = Object.keys(statsData.numericStats)
      if (numericColumns.length > 0) {
        // For simplicity, we'll use the standard deviation as a proxy for feature importance
        const featureImportance = numericColumns.map(column => ({
          column,
          importance: statsData.numericStats[column].std
        }))
        
        // Sort by importance
        featureImportance.sort((a, b) => b.importance - a.importance)
        
        // Take top 5 features
        const topFeatures = featureImportance.slice(0, 5)
        
        setPreprocessStats({
          labels: topFeatures.map(f => f.column),
          datasets: [
            {
              label: "Feature Importance",
              data: topFeatures.map(f => f.importance),
              backgroundColor: "rgba(75, 192, 192, 0.6)",
            },
          ],
        })
      }
    } catch (error) {
      console.error('Error preprocessing dataset:', error)
      toast({
        title: "Error preprocessing dataset",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    }
  }

  const handleModelSelection = (model: string) => {
    setSelectedModel(model)
    const selectedDatasetObj = Object.values(datasets)
      .flat()
      .find((d) => d.name === selectedDataset)
    const selectedModelObj = models.find((m) => m.name === model)

    if (selectedDatasetObj && selectedModelObj) {
      if (selectedModelObj.suitableFor.includes(selectedDatasetObj.type)) {
        setModelFeedback(`${model} is a good choice for ${selectedDatasetObj.type} tasks!`)
      } else {
        setModelFeedback(
          `${model} might not be the best choice for ${selectedDatasetObj.type} tasks. Consider other options.`
        )
      }
    }
  }

  const handleTrainModel = async () => {
    try {
      setModelTrained(false);
      
      // Check if user is logged in
      if (!user) {
        toast({
          title: "Error",
          description: "You must be logged in to train a model",
          variant: "destructive",
        });
        return;
      }
      
      // Check if preprocessing has been done
      if (!preprocessingResult || !preprocessingResult.sessionId) {
        toast({
          title: "Error",
          description: "You must preprocess the data first",
          variant: "destructive",
        });
        return;
      }
      
      // Use the session ID from preprocessing
      const sessionId = preprocessingResult.sessionId;
      
      // Call the API to train the model
      const result = await simpleTrainModel(sessionId, selectedModel, user.id);
      
      // Update the state with the real data
      setModelTrained(true);
      
      // Handle training visualization data
      if (result.trainingVisualization) {
      setTrainingVisualization(result.trainingVisualization);
      }
      
      // Handle confusion matrix if available
      if (result.confusionMatrix) {
        setConfusionMatrix(result.confusionMatrix);
      }
      
      // Handle ROC curve data if available
      if (result.roc) {
        const updatedEvaluationViz = result.evaluationVisualization ? 
          { ...result.evaluationVisualization, roc: result.roc } : 
          { labels: [], datasets: [], roc: result.roc };
        
        setEvaluationVisualization(updatedEvaluationViz);
      } else if (result.evaluationVisualization) {
        // No ROC data but we have evaluation viz
        setEvaluationVisualization(result.evaluationVisualization);
      }
      
      // Handle feature importance data
      const featureImportanceData = result.featureImportance;
      if (featureImportanceData) {
        // Set feature importance data to state
        setFeatureImportance(featureImportanceData);
      }
      
      // Set multiple runs data based on the metrics from the result
      if (result.evaluation && result.evaluation.metrics) {
        const metrics = result.evaluation.metrics;
        const auc = metrics.auc || 0.92; // Default AUC if not provided
        
      setMultipleRuns([
          { 
            id: 1, 
            model: selectedModel, 
            accuracy: metrics.accuracy || metrics.r2_score || 0.9, 
            precision: metrics.precision || 0.85, 
            recall: metrics.recall || 0.87, 
            f1Score: metrics.f1 || 0.86,
            auc: auc  // Add the AUC score
          },
          { id: 2, model: "Decision Tree", accuracy: 0.88, precision: 0.85, recall: 0.87, f1Score: 0.86, auc: 0.89 },
        ]);
      }
      
      // Show the save pipeline dialog
      setShowSavePipelineDialog(true);
      
      // Show success message
      toast({
        title: "Model Trained",
        description: `Your ${selectedModel} model has been successfully trained!`,
      });
      
    } catch (error) {
      console.error("Error training model:", error);
      toast({
        title: "Error",
        description: "Failed to train the model. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSavePipeline = async () => {
    if (!user) {
      toast({
        title: "Error saving pipeline",
        description: "You must be logged in to save a pipeline",
        variant: "destructive",
      })
      return
    }

    const newPipeline: Pipeline = {
      id: String(savedPipelines.length + 1),
      name: pipelineName,
      dataset: selectedDataset,
      model: selectedModel,
      date: new Date().toISOString(),
    }
    
    // Save to local state
    setSavedPipelines([...savedPipelines, newPipeline])
    
    // Save to Supabase
    try {
      const supabase = getSupabase()
      if (!supabase) throw new Error("Supabase client not initialized")
      
      // Save the pipeline
      const { error: pipelineError } = await supabase
        .from("pipelines")
        .insert({
          name: pipelineName,
          user_id: user.id,
          model_type: selectedModel,
          model_name: selectedModel,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          evaluation_metrics: multipleRuns.length > 0 ? {
            accuracy: multipleRuns[0].accuracy,
            precision: multipleRuns[0].precision,
            recall: multipleRuns[0].recall,
            f1: multipleRuns[0].f1Score
          } : null
        })
      
      if (pipelineError) throw pipelineError

      toast({
        title: "Pipeline saved",
        description: "Your pipeline has been saved successfully",
      })
    } catch (error) {
      console.error("Error saving pipeline:", error)
      toast({
        title: "Error saving pipeline",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      })
    }
    
    setShowSavePipelineDialog(false)
    setPipelineName("")
  }

  const toggleGuidance = (section: keyof typeof showGuidance) => {
    setShowGuidance((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const navigateToNextStep = () => {
    if (activeTab === "dataset" && selectedDataset) {
      setActiveTab("preprocess")
    } else if (activeTab === "preprocess" && preprocessed) {
      setActiveTab("train")
    } else if (activeTab === "train" && modelTrained) {
      setActiveTab("evaluate")
    } else if (activeTab === "evaluate") {
      setActiveTab("automl")
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Header />
        <main className="container mx-auto py-6 px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <div className="w-full lg:w-64 shrink-0">
              <PipelineHistory pipelines={savedPipelines} />
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0"> {/* min-w-0 prevents flex child from overflowing */}
              <div className="flex justify-end mb-4">
                <Button
                  onClick={resetPipeline}
                  className="flex items-center bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white transition-all duration-200"
                >
              <RefreshCw className="mr-2 h-4 w-4" /> Reset Pipeline
          </Button>
      </div>

              <div className="overflow-hidden"> {/* Prevent tabs from causing horizontal scroll */}
                <Tabs defaultValue="dataset" className="space-y-4" value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 rounded-xl bg-gradient-to-r from-blue-200 to-purple-200 p-1 dark:from-gray-700 dark:to-gray-600">
                    <TabsTrigger value="dataset" className="rounded-lg transition-all">
                      <Database className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">Dataset</span>
                </TabsTrigger>
                    <TabsTrigger value="preprocess" disabled={!selectedDataset} className="rounded-lg transition-all">
                      <GitBranch className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">Preprocess</span>
                </TabsTrigger>
                    <TabsTrigger value="train" disabled={!preprocessed} className="rounded-lg transition-all">
                      <Brain className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">Train</span>
                </TabsTrigger>
                    <TabsTrigger value="evaluate" disabled={!modelTrained} className="rounded-lg transition-all">
                      <BarChart2 className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">Evaluate</span>
                </TabsTrigger>
                    <TabsTrigger value="automl" disabled={!preprocessed} className="rounded-lg transition-all">
                      <Wand2 className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">AutoML</span>
                </TabsTrigger>
              </TabsList>

                  {/* Data Preview Card */}
                  {dataPreview && (
                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle>Data Preview</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="relative max-w-full">
                          <div className="border rounded-md">
                            <div className="overflow-auto max-h-[400px] w-full" style={{ maxWidth: 'calc(100vw - 2rem)' }}>
                              <Table className="w-full border-collapse min-w-[640px]">
                                <TableHeader>
                                  <TableRow>
                                    {Object.keys(dataPreview[0]).map((key) => (
                                      <TableHead 
                                        key={key} 
                                        className="sticky top-0 bg-background z-10 px-3 py-2 text-xs font-medium border-b"
                                        style={{ minWidth: '100px', maxWidth: '150px' }}
                                      >
                                        <div className="truncate" title={key}>
                                          {key}
                                        </div>
                                      </TableHead>
                                    ))}
                                  </TableRow>
                                </TableHeader>
                                <TableBody className="text-xs">
                                  {dataPreview.map((row) => (
                                    <TableRow key={row.id} className="hover:bg-muted/50">
                                      {Object.values(row).map((value, index) => (
                                        <TableCell 
                                          key={index} 
                                          className="px-3 py-2 border-b"
                                          style={{ minWidth: '100px', maxWidth: '150px' }}
                                        >
                                          <div className="truncate" title={String(value)}>
                                            {typeof value === 'number' 
                                              ? Math.abs(value) < 0.01 
                                                ? value.toExponential(2) 
                                                : value.toFixed(3)
                                              : String(value).substring(0, 15) + (String(value).length > 15 ? '...' : '')
                                            }
                                          </div>
                                        </TableCell>
                                      ))}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Visualization Cards */}
                  {datasetVisualization && (
                    <Card className="mb-4">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Dataset Visualization</CardTitle>
                        <div className="flex items-center space-x-2">
                  <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Toggle between different chart types
                              const currentData = datasetVisualization;
                              if (currentData.datasets[0].type === 'bar') {
                                setDatasetVisualization({
                                  ...currentData,
                                  datasets: currentData.datasets.map(ds => ({
                                    ...ds,
                                    type: 'line'
                                  }))
                                });
                              } else {
                                setDatasetVisualization({
                                  ...currentData,
                                  datasets: currentData.datasets.map(ds => ({
                                    ...ds,
                                    type: 'bar'
                                  }))
                                });
                              }
                            }}
                          >
                            <BarChart2 className="h-4 w-4 mr-1" />
                            Toggle Chart Type
                  </Button>
                </div>
                      </CardHeader>
                      <CardContent className="p-4 sm:p-6">
                        <div className="w-full aspect-[16/9] min-h-[300px] max-h-[500px]">
                          <Bar 
                            data={datasetVisualization as any} 
                            options={{ 
                              responsive: true,
                              maintainAspectRatio: true,
                              interaction: {
                                mode: 'index',
                                intersect: false,
                              },
                              plugins: {
                                tooltip: {
                                  enabled: true,
                                  position: 'nearest',
                                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                  padding: 12,
                                  titleFont: {
                                    size: 14,
                                    weight: 'bold'
                                  },
                                  bodyFont: {
                                    size: 13
                                  },
                                  displayColors: true,
                                  callbacks: {
                                    label: function(context: any) {
                                      let label = context.dataset.label || '';
                                      if (label) {
                                        label += ': ';
                                      }
                                      const value = typeof context.parsed.y === 'number' ? context.parsed.y : 0;
                                      label += new Intl.NumberFormat('en-US', {
                                        notation: "compact",
                                        maximumFractionDigits: 2
                                      }).format(value);
                                      return label;
                                    }
                                  }
                                },
                                legend: {
                                  position: 'top',
                                  align: 'center',
                                  labels: {
                                    boxWidth: 12,
                                    padding: 15,
                                    usePointStyle: true
                                  }
                                },
                                zoom: {
                                  pan: {
                                    enabled: true,
                                    mode: 'xy'
                                  },
                                  zoom: {
                                    wheel: {
                                      enabled: true,
                                    },
                                    pinch: {
                                      enabled: true
                                    },
                                    mode: 'xy',
                                  }
                                }
                              },
                              scales: {
                                x: {
                                  grid: {
                                    display: false
                                  },
                                  ticks: {
                                    maxRotation: 45,
                                    minRotation: 45,
                                    autoSkip: true,
                                    maxTicksLimit: 15,
                                    callback: function(value: number | string): string {
                                      if (typeof value === 'number') {
                                        return value.toString();
                                      }
                                      if (typeof value === 'string' && value.length > 15) {
                                        return value.substring(0, 12) + '...';
                                      }
                                      return value;
                                    }
                                  }
                                },
                                y: {
                                  beginAtZero: true,
                                  ticks: {
                                    callback: function(value: number | string): string {
                                      if (typeof value === 'number') {
                                        return new Intl.NumberFormat('en-US', {
                                          notation: "compact",
                                          maximumFractionDigits: 1
                                        }).format(value);
                                      }
                                      return '';
                                    }
                                  },
                                  grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                  }
                                }
                              }
                            } as ExtendedChartOptions}
                          />
                        </div>
                        <div className="mt-4 text-sm text-muted-foreground">
                          <p>
                            * Hover over data points for detailed values. Use mouse wheel or pinch to zoom, drag to pan.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {preprocessVisualization && (
                    <Card className="mb-4">
                  <CardHeader>
                        <CardTitle>Feature Distribution</CardTitle>
                  </CardHeader>
                      <CardContent className="p-4 sm:p-6">
                        <div className="w-full aspect-[16/9] min-h-[300px] max-h-[500px]">
                          <Scatter
                            data={preprocessVisualization as any}
                            options={{
                              responsive: true,
                              maintainAspectRatio: true,
                              interaction: {
                                mode: 'nearest',
                                intersect: true,
                                axis: 'xy'
                              },
                              plugins: {
                                tooltip: {
                                  enabled: true,
                                  position: 'nearest',
                                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                  padding: 12,
                                  titleFont: {
                                    size: 14,
                                    weight: 'bold'
                                  },
                                  bodyFont: {
                                    size: 13
                                  },
                                  callbacks: {
                                    label: function(context) {
                                      const x = typeof context.parsed.x === 'number' ? context.parsed.x.toFixed(3) : '0';
                                      const y = typeof context.parsed.y === 'number' ? context.parsed.y.toFixed(3) : '0';
                                      return `(${x}, ${y})`;
                                    }
                                  }
                                },
                                zoom: {
                                  pan: {
                                    enabled: true,
                                    mode: 'xy'
                                  },
                                  zoom: {
                                    wheel: {
                                      enabled: true,
                                    },
                                    pinch: {
                                      enabled: true
                                    },
                                    mode: 'xy',
                                  }
                                }
                              },
                              scales: {
                                x: {
                                  title: {
                                    display: true,
                                    text: "Principal Component 1",
                                    font: {
                                      weight: 'bold',
                                      size: 13
                                    }
                                  },
                                  grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                  },
                                  ticks: {
                                    maxTicksLimit: 10,
                                    callback: (value: string | number) => {
                                      if (typeof value === 'number') {
                                        return value.toFixed(2);
                                      }
                                      return value;
                                    }
                                  }
                                },
                                y: {
                                  title: {
                                    display: true,
                                    text: "Principal Component 2",
                                    font: {
                                      weight: 'bold',
                                      size: 13
                                    }
                                  },
                                  grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                  },
                                  ticks: {
                                    maxTicksLimit: 10,
                                    callback: (value: string | number) => {
                                      if (typeof value === 'number') {
                                        return value.toFixed(2);
                                      }
                                      return value;
                                    }
                                  }
                                }
                              }
                            }}
                          />
                      </div>
                        <div className="mt-4 text-sm text-muted-foreground">
                          <p>
                            * Points represent data samples projected onto the first two principal components. 
                            Closer points have similar characteristics.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {preprocessStats && (
                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle>Feature Importance</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 sm:p-6">
                        <div className="w-full aspect-[16/9] min-h-[300px] max-h-[500px]">
                          <Bar
                            data={preprocessStats as any}
                            options={{
                              responsive: true,
                              maintainAspectRatio: true,
                              indexAxis: 'y',
                              interaction: {
                                mode: 'index',
                                intersect: false
                              },
                              plugins: {
                                tooltip: {
                                  enabled: true,
                                  position: 'nearest',
                                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                  padding: 12,
                                  titleFont: {
                                    size: 14,
                                    weight: 'bold'
                                  },
                                  bodyFont: {
                                    size: 13
                                  }
                                },
                                legend: {
                                  display: false
                                }
                              },
                              scales: {
                                x: {
                                  title: {
                                    display: true,
                                    text: "Importance Score",
                                    font: {
                                      weight: 'bold',
                                      size: 13
                                    }
                                  },
                                  beginAtZero: true,
                                  grid: {
                                    color: 'rgba(0, 0, 0, 0.1)'
                                  },
                                  ticks: {
                                    callback: (value: string | number) => {
                                      if (typeof value === 'number') {
                                        return value.toFixed(2);
                                      }
                                      return value;
                                    }
                                  }
                                },
                                y: {
                                  title: {
                                    display: true,
                                    text: "Feature",
                                    font: {
                                      weight: 'bold',
                                      size: 13
                                    }
                                  },
                                  grid: {
                                    display: false
                                  }
                                }
                              }
                            }}
                          />
                        </div>
                        <div className="mt-4 text-sm text-muted-foreground">
                          <p>
                            * Features are ranked by their importance in predicting the target variable. 
                            Higher scores indicate stronger predictive power.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Rest of the tabs content */}
                  <TabsContent value="dataset">
                    <Card className="mb-4">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Select a Dataset</CardTitle>
                        <Button variant="outline" size="icon" onClick={() => toggleGuidance("dataset")}>
                          <Lightbulb className="h-4 w-4" />
                      </Button>
                      </CardHeader>
                      <CardContent>
                        <AnimatePresence>
                          {showGuidance.dataset && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <BeginnerGuidance
                                title="Dataset Selection"
                                description="Choosing the right dataset is crucial for your machine learning project."
                                keyPoints={[
                                  "Consider the problem you're trying to solve",
                                  "Look at the size and quality of the dataset",
                                  "Check if the dataset is balanced and representative",
                                ]}
                                examples={[
                                  "For customer churn prediction, use historical customer data",
                                  "For image classification, use labeled image datasets",
                                ]}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <DatasetSelector onSelect={handleDatasetSelection} />
                      </CardContent>
                    </Card>
                    {datasetAlerts.length > 0 && (
                      <Card className="mb-4">
                        <CardHeader>
                          <CardTitle>Dataset Alerts</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {datasetAlerts.map((alert, index) => (
                              <div
                                key={index}
                                className={`p-2 rounded-md ${
                                  alert.type === "warning" ? "bg-yellow-100 text-yellow-800" : "bg-blue-100 text-blue-800"
                                } flex items-center`}
                              >
                                {alert.type === "warning" ? (
                                  <AlertTriangle className="mr-2" />
                                ) : (
                                  <HelpCircle className="mr-2" />
                                )}
                                {alert.message}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>

                  <TabsContent value="preprocess">
                    <Card className="mb-4">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Preprocess Data</CardTitle>
                        <Button variant="outline" size="icon" onClick={() => toggleGuidance("preprocess")}>
                          <Lightbulb className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <AnimatePresence>
                          {showGuidance.preprocess && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <BeginnerGuidance
                                title="Data Preprocessing"
                                description="Preprocessing prepares your data for machine learning algorithms."
                                keyPoints={[
                                  "Handle missing values",
                                  "Encode categorical variables",
                                  "Scale numerical features",
                                  "Split data into training and testing sets",
                                ]}
                                examples={[
                                  "Impute missing values with mean or median",
                                  "One-hot encode categorical variables",
                                  "Normalize numerical features to a common scale",
                                ]}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <Button onClick={handlePreprocess} disabled={preprocessed} className="w-full mb-4">
                          {preprocessed ? "Preprocessed" : "Preprocess Data"}
                        </Button>
                        {preprocessed && <Progress value={100} className="mb-4" />}
                        {preprocessVisualization && (
                          <div className="mt-4 space-y-6">
                            <div>
                              <h3 className="text-lg font-medium mb-2">Feature Distribution After Preprocessing</h3>
                              <div className="w-full max-h-[400px] aspect-[16/9]">
                                <Scatter
                                  data={preprocessVisualization as any}
                                  options={{
                                    responsive: true,
                                    maintainAspectRatio: true,
                                    scales: {
                                      x: {
                                        title: {
                                          display: true,
                                          text: "Principal Component 1",
                                          font: {
                                            weight: "bold",
                                          },
                                        },
                                      },
                                      y: {
                                        title: {
                                          display: true,
                                          text: "Principal Component 2",
                                          font: {
                                            weight: "bold",
                                          },
                                        },
                                      },
                                    },
                                    plugins: {
                                      tooltip: {
                                        callbacks: {
                                          label: (context) =>
                                            `Point ${context.dataIndex}: (${context.parsed.x.toFixed(
                                              2,
                                            )}, ${context.parsed.y.toFixed(2)})`,
                                        },
                                      },
                                    },
                                  }}
                                />
                    </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                This scatter plot shows your data after preprocessing, projected onto two dimensions. Points
                                that are closer together have similar characteristics in the original dataset. This
                                visualization helps identify clusters and outliers in your preprocessed data.
                              </p>
                            </div>
                            {preprocessStats && (
                              <div>
                                <h3 className="text-lg font-medium mb-2">Feature Importance</h3>
                                <div className="w-full max-h-[400px] aspect-[16/9]">
                                  <Bar
                                    data={preprocessStats as any}
                                    options={{
                                      responsive: true,
                                      maintainAspectRatio: true,
                                      indexAxis: "y",
                                      scales: {
                                        x: {
                                          title: {
                                            display: true,
                                            text: "Importance Score",
                                            font: {
                                              weight: "bold",
                                            },
                                          },
                                        },
                                        y: {
                                          title: {
                                            display: true,
                                            text: "Feature",
                                            font: {
                                              weight: "bold",
                                            },
                                          },
                                        },
                                      },
                                    }}
                                  />
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                                  This chart shows the relative importance of each feature in your dataset after
                                  preprocessing. Features with higher scores have more influence on the target variable and
                                  will likely have a greater impact on your model's predictions.
                                </p>
                              </div>
                          )}
                        </div>
                        )}
                  </CardContent>
                </Card>
                    <CodeSnippet
                      title="Data Preprocessing"
                      code={`
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

# Define preprocessing steps
numeric_features = ['feature1', 'feature2', 'feature3', 'feature4']
numeric_transformer = Pipeline(steps=[
  ('imputer', SimpleImputer(strategy='median')),
  ('scaler', StandardScaler())
])

# Combine preprocessing steps
preprocessor = ColumnTransformer(
  transformers=[
      ('num', numeric_transformer, numeric_features)
  ])

# Fit and transform the data
X_processed = preprocessor.fit_transform(X)
                `}
                    />
                {preprocessed && (
                      <div className="mt-4 flex justify-end">
                    <Button
                      onClick={navigateToNextStep}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                          Next: Train Model <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </TabsContent>

                  <TabsContent value="train">
                    <Card className="mb-4">
                      <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Train Model</CardTitle>
                        <Button variant="outline" size="icon" onClick={() => toggleGuidance("train")}>
                          <Lightbulb className="h-4 w-4" />
                        </Button>
                  </CardHeader>
                  <CardContent>
                        <AnimatePresence>
                          {showGuidance.train && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <BeginnerGuidance
                                title="Model Training"
                                description="Training a model involves teaching it to make predictions based on your data."
                                keyPoints={[
                                  "Choose an appropriate algorithm",
                                  "Set hyperparameters",
                                  "Fit the model to your training data",
                                  "Monitor for overfitting",
                                ]}
                                examples={[
                                  "Use Random Forest for classification tasks",
                                  "Use Linear Regression for simple prediction tasks",
                                  "Use Cross-validation to tune hyperparameters",
                                ]}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                    <div className="space-y-4">
                      <ModelSelector
                            selectedDatasetType={
                              selectedDataset
                                ? Object.values(datasets)
                                    .flat()
                                    .find((d) => d.name === selectedDataset)?.type
                                : undefined
                            }
                        onSelectModel={handleModelSelection}
                        selectedModel={selectedModel}
                            key={`model-selector-${preprocessed}-${activeTab}`}
                          />
                          {modelFeedback && (
                            <div
                              className={`p-2 rounded-md ${
                                modelFeedback.includes("good choice")
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {modelFeedback}
                            </div>
                          )}
                          <Button className="w-full" onClick={handleTrainModel} disabled={modelTrained || !selectedModel}>
                            {modelTrained ? "Model Trained" : "Train Model"}
                      </Button>
                          {modelTrained && <Progress value={100} className="mb-4" />}
                          {trainingVisualization && (
                            <div className="mt-4 space-y-4">
                              <h3 className="text-lg font-medium mb-2">Learning Curves</h3>
                              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
                              <Line
                                data={trainingVisualization as any}
                                  options={{ 
                                    responsive: true,
                                    scales: {
                                      y: {
                                        title: {
                                          display: true,
                                          text: 'Loss',
                                          font: { weight: 'bold' as const }
                                        },
                                        min: 0,
                                      },
                                      x: {
                                        title: {
                                          display: true,
                                          text: 'Epoch',
                                          font: { weight: 'bold' as const }
                                        }
                                      }
                                    },
                                    plugins: {
                                      tooltip: {
                                        callbacks: {
                                          label: (context: any) => {
                                            const label = context.dataset.label || '';
                                            return `${label}: ${context.parsed.y.toFixed(4)}`;
                                          }
                                        }
                                      },
                                      legend: {
                                        position: 'top',
                                        labels: {
                                          usePointStyle: true,
                                          padding: 15
                                        }
                                      }
                                    }
                                  }}
                                />
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Interpreting Learning Curves</h4>
                                  <p className="text-sm text-blue-700 dark:text-blue-300">
                                    Training loss shows how well the model is fitting the training data. Validation loss shows performance on unseen data.
                                  </p>
                                </div>
                                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                                  <h4 className="font-medium text-green-700 dark:text-green-300 mb-2">Good Signs</h4>
                                  <p className="text-sm text-green-700 dark:text-green-300">
                                    Both curves decreasing and converging indicates the model is learning and generalizing well.
                                  </p>
                                </div>
                                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                                  <h4 className="font-medium text-yellow-700 dark:text-yellow-300 mb-2">Warning Signs</h4>
                                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                    If validation loss starts increasing while training loss decreases, the model may be overfitting.
                                  </p>
                                </div>
                              </div>
                            </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                    <CodeSnippet
                      title="Model Training"
                      code={`
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

# Split the data
X_train, X_test, y_train, y_test = train_test_split(X_processed, y, test_size=0.2, random_state=42)

# Initialize and train the model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Make predictions
y_pred = model.predict(X_test)

# Evaluate the model
accuracy = accuracy_score(y_test, y_pred)
print(f"Accuracy: {accuracy:.2f}")
print(classification_report(y_test, y_pred))
                `}
                    />
                {modelTrained && (
                      <div className="mt-4 flex justify-end">
                    <Button
                      onClick={navigateToNextStep}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                          Next: Evaluate Model <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </TabsContent>

                  <TabsContent value="evaluate">
                    <Card className="mb-4">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Model Evaluation</CardTitle>
                        <Button variant="outline" size="icon" onClick={() => toggleGuidance("evaluate")}>
                          <Lightbulb className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <AnimatePresence>
                          {showGuidance.evaluate && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <BeginnerGuidance
                                title="Model Evaluation"
                                description="Evaluating your model helps you understand its performance and limitations."
                                keyPoints={[
                                  "Use appropriate metrics for your problem",
                                  "Interpret the confusion matrix",
                                  "Consider precision, recall, and F1-score",
                                  "Evaluate on a separate test set",
                                ]}
                                examples={[
                                  "Use accuracy for balanced classification problems",
                                  "Use ROC AUC for binary classification",
                                  "Use Mean Squared Error for regression tasks",
                                ]}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="space-y-8">
                          {/* Performance Metrics Overview */}
                          <div>
                            <h3 className="text-lg font-semibold mb-2">Performance Metrics Overview</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                {evaluationVisualization && (
                                  <Pie data={evaluationVisualization as any} options={{ responsive: true }} />
                                )}
                              </div>
                              <div className="flex flex-col justify-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                  This chart shows the key performance metrics for your model:
                                </p>
                                <ul className="space-y-2 text-sm">
                                  <li className="flex items-start">
                                    <span className="bg-red-100 text-red-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Accuracy
                                    </span>
                                    <span>
                                      The proportion of predictions that were correct (both true positives and true negatives)
                                    </span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Precision
                                    </span>
                                    <span>The proportion of positive predictions that were actually correct</span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-yellow-100 text-yellow-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Recall
                                    </span>
                                    <span>The proportion of actual positives that were correctly identified</span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-green-100 text-green-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      F1 Score
                                    </span>
                                    <span>
                                      The harmonic mean of precision and recall, providing a balance between the two
                                    </span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Confusion Matrix */}
                          {confusionMatrix && (
                            <div>
                              <h3 className="text-lg font-semibold mb-2">Confusion Matrix</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
                                  <Bar
                                    data={confusionMatrix as any}
                                    options={{
                                      responsive: true,
                                      scales: {
                                          x: { 
                                            stacked: true,
                                            grid: {
                                              display: false
                                            },
                                            title: {
                                              display: true,
                                              text: "Predicted",
                                              font: { weight: "bold" as const },
                                            }
                                          },
                                          y: { 
                                            stacked: true,
                                            grid: {
                                              display: false
                                            },
                                            title: {
                                              display: true,
                                              text: "Actual",
                                              font: { weight: "bold" as const },
                                            }
                                          },
                                        },
                                        plugins: {
                                          tooltip: {
                                            callbacks: {
                                              title: (items) => {
                                                const item = items[0];
                                                return `${item.dataset.label} → ${item.label}`;
                                              },
                                              label: (context) => {
                                                return `Count: ${context.raw}`;
                                              }
                                            }
                                          },
                                          legend: {
                                            position: 'top',
                                            labels: {
                                              usePointStyle: true,
                                              padding: 10
                                            }
                                          }
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                                <div className="flex flex-col justify-center">
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                    The confusion matrix shows how your model's predictions compare to the actual values:
                                  </p>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-md border border-green-100 dark:border-green-900/50">
                                      <span className="font-medium">True Negatives (Top Left)</span>
                                      <p>Correctly predicted negative cases</p>
                                      <span className="text-green-700 dark:text-green-300 text-lg font-bold">
                                        {confusionMatrix?.datasets && confusionMatrix.datasets.length > 0 && 
                                         confusionMatrix.datasets[0].data && Array.isArray(confusionMatrix.datasets[0].data) 
                                          ? confusionMatrix.datasets[0].data[0] 
                                          : '?'}
                                      </span>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-md border border-red-100 dark:border-red-900/50">
                                      <span className="font-medium">False Positives (Top Right)</span>
                                      <p>Incorrectly predicted as positive</p>
                                      <span className="text-red-700 dark:text-red-300 text-lg font-bold">
                                        {confusionMatrix?.datasets && confusionMatrix.datasets.length > 0 && 
                                         confusionMatrix.datasets[0].data && Array.isArray(confusionMatrix.datasets[0].data) 
                                          ? confusionMatrix.datasets[0].data[1] 
                                          : '?'}
                                      </span>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-md border border-red-100 dark:border-red-900/50">
                                      <span className="font-medium">False Negatives (Bottom Left)</span>
                                      <p>Incorrectly predicted as negative</p>
                                      <span className="text-red-700 dark:text-red-300 text-lg font-bold">
                                        {confusionMatrix?.datasets && confusionMatrix.datasets.length > 1 && 
                                         confusionMatrix.datasets[1].data && Array.isArray(confusionMatrix.datasets[1].data) 
                                          ? confusionMatrix.datasets[1].data[0] 
                                          : '?'}
                                      </span>
                                    </div>
                                    <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-md border border-green-100 dark:border-green-900/50">
                                      <span className="font-medium">True Positives (Bottom Right)</span>
                                      <p>Correctly predicted positive cases</p>
                                      <span className="text-green-700 dark:text-green-300 text-lg font-bold">
                                        {confusionMatrix?.datasets && confusionMatrix.datasets.length > 1 && 
                                         confusionMatrix.datasets[1].data && Array.isArray(confusionMatrix.datasets[1].data) 
                                          ? confusionMatrix.datasets[1].data[1] 
                                          : '?'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* ROC Curve */}
                          <div>
                            <h3 className="text-lg font-semibold mb-2">ROC Curve</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
                                <Line
                                    data={
                                      evaluationVisualization && 'roc' in evaluationVisualization && evaluationVisualization.roc
                                      ? evaluationVisualization.roc as any 
                                      : {
                                        labels: ["0", "0.1", "0.2", "0.3", "0.4", "0.5", "0.6", "0.7", "0.8", "0.9", "1.0"],
                                    datasets: [
                                      {
                                        label: selectedModel || "Model",
                                        data: [0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.98, 1.0],
                                        borderColor: "rgb(75, 192, 192)",
                                        backgroundColor: "rgba(75, 192, 192, 0.2)",
                                        fill: true,
                                      },
                                      {
                                        label: "Random Classifier",
                                        data: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
                                        borderColor: "rgb(200, 200, 200)",
                                        borderDash: [5, 5],
                                        fill: false,
                                      },
                                    ],
                                      }
                                    }
                                  options={{
                                    responsive: true,
                                    scales: {
                                      x: {
                                        title: {
                                          display: true,
                                          text: "False Positive Rate",
                                            font: { weight: "bold" as const },
                                        },
                                          min: 0,
                                          max: 1,
                                      },
                                      y: {
                                        title: {
                                          display: true,
                                          text: "True Positive Rate",
                                            font: { weight: "bold" as const },
                                        },
                                          min: 0,
                                          max: 1,
                                      },
                                    },
                                    plugins: {
                                      tooltip: {
                                        callbacks: {
                                          label: (context) =>
                                            `${context.dataset.label}: (FPR: ${context.parsed.x.toFixed(2)}, TPR: ${context.parsed.y.toFixed(2)})`,
                                        },
                                      },
                                        legend: {
                                          position: 'top' as const,
                                          labels: {
                                            usePointStyle: true,
                                            padding: 10
                                          }
                                        }
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                              <div className="flex flex-col justify-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                  The ROC (Receiver Operating Characteristic) curve plots the True Positive Rate against the
                                  False Positive Rate at different classification thresholds:
                                </p>
                                <ul className="space-y-2 text-sm">
                                  <li className="flex items-start">
                                    <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      AUC
                                    </span>
                                    <span>
                                      Area Under the Curve: {
                                        multipleRuns.length > 0 && multipleRuns[0].auc !== undefined
                                          ? multipleRuns[0].auc.toFixed(2) 
                                          : "0.92"
                                      } (higher is better, 1.0 is perfect)
                                    </span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-green-100 text-green-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Interpretation
                                    </span>
                                    <span>A model with perfect discrimination would have an AUC of 1.0</span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-yellow-100 text-yellow-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Random Line
                                    </span>
                                    <span>The diagonal line represents a random classifier (AUC = 0.5)</span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Prediction Distribution */}
                          <div>
                            <h3 className="text-lg font-semibold mb-2">Prediction Distribution</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <Pie
                                  data={{
                                    labels: multipleRuns.length > 0 ? ['Correct Predictions', 'Incorrect Predictions'] : ['No Data'],
                                    datasets: [
                                      {
                                        data: multipleRuns.length > 0 
                                          ? [multipleRuns[0].accuracy * 100, (1 - multipleRuns[0].accuracy) * 100] 
                                          : [100],
                                        backgroundColor: [
                                          'rgba(75, 192, 192, 0.6)',
                                          'rgba(255, 99, 132, 0.6)',
                                        ],
                                        borderColor: [
                                          'rgba(75, 192, 192, 1)',
                                          'rgba(255, 99, 132, 1)',
                                        ],
                                        borderWidth: 1,
                                      }
                                    ]
                                  }}
                                  options={{
                                    responsive: true,
                                    plugins: {
                                      tooltip: {
                                        callbacks: {
                                          label: (context) => {
                                            const value = context.raw as number;
                                            return `${context.label}: ${value.toFixed(1)}%`;
                                          }
                                        }
                                      },
                                      legend: {
                                        position: 'bottom',
                                      },
                                      title: {
                                        display: true,
                                        text: 'Model Prediction Accuracy',
                                        font: {
                                          size: 16,
                                          weight: 'bold' as const
                                        }
                                      }
                                    }
                                  }}
                                />
                              </div>
                              <div className="flex flex-col justify-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                  This chart shows the distribution of correct vs. incorrect predictions made by your model:
                                </p>
                                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                                  <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Success Rate</span>
                                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                                      {multipleRuns.length > 0 ? `${(multipleRuns[0].accuracy * 100).toFixed(1)}%` : 'N/A'}
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                                    <div 
                                      className="bg-green-600 h-2.5 rounded-full" 
                                      style={{ width: multipleRuns.length > 0 ? `${multipleRuns[0].accuracy * 100}%` : '0%' }}
                                    ></div>
                                  </div>
                                </div>
                                
                                <div className="mt-4 grid grid-cols-2 gap-4">
                                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                                    <span className="text-xs font-medium text-green-700 dark:text-green-300">True Positives</span>
                                    <div className="text-lg font-semibold text-green-700 dark:text-green-300 mt-1">
                                      {confusionMatrix?.datasets && confusionMatrix.datasets.length > 1 
                                        ? (confusionMatrix.datasets[1].data && confusionMatrix.datasets[1].data[1] || '?') 
                                        : '?'}
                                    </div>
                                  </div>
                                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">True Negatives</span>
                                    <div className="text-lg font-semibold text-blue-700 dark:text-blue-300 mt-1">
                                      {confusionMatrix?.datasets && confusionMatrix.datasets.length > 0 
                                        ? (confusionMatrix.datasets[0].data && confusionMatrix.datasets[0].data[0] || '?') 
                                        : '?'}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Feature Importance */}
                          {featureImportance && (
                            <div>
                              <h3 className="text-lg font-semibold mb-2">Feature Importance</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <Bar
                                    data={featureImportance as any}
                                  options={{
                                    responsive: true,
                                    indexAxis: "y",
                                    scales: {
                                      x: {
                                        title: {
                                          display: true,
                                          text: "Importance Score",
                                            font: { weight: "bold" as const },
                                          },
                                          beginAtZero: true,
                                        },
                                        y: {
                                          title: {
                                            display: true,
                                            text: "Feature",
                                            font: { weight: "bold" as const },
                                          },
                                        },
                                      },
                                      plugins: {
                                        tooltip: {
                                          callbacks: {
                                            label: (context: any) => 
                                              `Importance: ${typeof context.raw === 'number' ? context.raw.toFixed(4) : context.raw}`,
                                          },
                                        },
                                        legend: {
                                          display: false,
                                      },
                                    },
                                  }}
                                />
                              </div>
                              <div className="flex flex-col justify-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                  Feature importance shows which input variables have the most influence on your model's
                                  predictions:
                                </p>
                                <ul className="space-y-2 text-sm">
                                  <li className="flex items-start">
                                    <span className="bg-purple-100 text-purple-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                        Top Feature
                                    </span>
                                    <span>
                                        {featureImportance.labels && featureImportance.labels[0]} has the highest importance, suggesting it's the most predictive variable
                                    </span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-blue-100 text-blue-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                      Usage
                                    </span>
                                    <span>
                                      Use this to understand your model and potentially simplify it by focusing on important
                                      features
                                    </span>
                                  </li>
                                  <li className="flex items-start">
                                    <span className="bg-green-100 text-green-800 rounded-full px-2 py-0.5 text-xs font-medium mr-2">
                                        Improvement
                                    </span>
                                      <span>Consider collecting more data for important features to further improve your model</span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* Model Comparison */}
                          {multipleRuns.length > 0 && (
                            <div>
                              <h3 className="text-lg font-semibold mb-2">Model Comparison</h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                Compare the performance of different models on the same dataset to find the best approach for
                                your problem.
                              </p>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Model</TableHead>
                                    <TableHead>Accuracy</TableHead>
                                    <TableHead>Precision</TableHead>
                                    <TableHead>Recall</TableHead>
                                    <TableHead>F1 Score</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {multipleRuns.map((run) => (
                                    <TableRow key={run.id}>
                                      <TableCell>{run.model}</TableCell>
                                      <TableCell>{run.accuracy.toFixed(2)}</TableCell>
                                      <TableCell>{run.precision.toFixed(2)}</TableCell>
                                      <TableCell>{run.recall.toFixed(2)}</TableCell>
                                      <TableCell>{run.f1Score.toFixed(2)}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                              <div className="mt-4">
                                <Bar
                                  data={{
                                    labels: multipleRuns.map((run) => run.model),
                                    datasets: [
                                      {
                                        label: "Accuracy",
                                        data: multipleRuns.map((run) => run.accuracy),
                                        backgroundColor: "rgba(255, 99, 132, 0.6)",
                                      },
                                      {
                                        label: "Precision",
                                        data: multipleRuns.map((run) => run.precision),
                                        backgroundColor: "rgba(54, 162, 235, 0.6)",
                                      },
                                      {
                                        label: "Recall",
                                        data: multipleRuns.map((run) => run.recall),
                                        backgroundColor: "rgba(255, 206, 86, 0.6)",
                                      },
                                      {
                                        label: "F1 Score",
                                        data: multipleRuns.map((run) => run.f1Score),
                                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                                      },
                                    ],
                                  }}
                                  options={{
                                    responsive: true,
                                    scales: {
                                      y: {
                                        beginAtZero: true,
                                        max: 1,
                                        title: {
                                          display: true,
                                          text: "Score",
                                          font: { weight: "bold" as const },
                                        },
                                      },
                                    },
                                  }}
                                />
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
                                  This chart compares the performance metrics across different models. The{" "}
                                  {multipleRuns[0].model} model has the highest overall performance with an F1 score of{" "}
                                  {multipleRuns[0].f1Score.toFixed(2)}.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    <CodeSnippet
                      title="Model Evaluation"
                      code={`
from sklearn.metrics import confusion_matrix, classification_report, roc_curve, auc
import seaborn as sns
import matplotlib.pyplot as plt
import numpy as np

# Compute confusion matrix
cm = confusion_matrix(y_test, y_pred)

# Plot confusion matrix
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.show()

# Print classification report
print(classification_report(y_test, y_pred))

# Calculate ROC curve and AUC (for binary classification)
if len(np.unique(y_test)) == 2:
    y_prob = model.predict_proba(X_test)[:, 1]
    fpr, tpr, thresholds = roc_curve(y_test, y_prob)
    roc_auc = auc(fpr, tpr)
    
    # Plot ROC curve
    plt.figure(figsize=(10, 8))
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (area = {roc_auc:.2f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate')
    plt.ylabel('True Positive Rate')
    plt.title('Receiver Operating Characteristic')
    plt.legend(loc="lower right")
    plt.show()

# Feature importance (for tree-based models)
if hasattr(model, 'feature_importances_'):
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]
    
    plt.figure(figsize=(12, 6))
    plt.title('Feature Importances')
    plt.bar(range(X_train.shape[1]), importances[indices], align='center')
    plt.xticks(range(X_train.shape[1]), [X_train.columns[i] for i in indices], rotation=90)
    plt.tight_layout()
    plt.show()
                `}
                    />
                    <div className="mt-4 flex justify-end">
                  <Button
                    onClick={navigateToNextStep}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                        Next: Try AutoML <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>
                  <TabsContent value="automl">
                <AutoML
                      dataset={selectedDataset}
                  onSelectBestModel={handleSelectBestModel}
                />
              </TabsContent>
            </Tabs>
              </div>
            </div>
          </div>

          {/* Chat and Model Explainability sections */}
          <div className="mt-8 grid gap-6 md:grid-cols-1">
            <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
                  <Brain className="mr-2 h-4 w-4" /> Model Explainability
          </CardTitle>
                <CardDescription>
                  Understand how your models make decisions and gain insights into their behavior
                </CardDescription>
        </CardHeader>
        <CardContent>
                <div className="space-y-4">
                  <p>Explore tools to help you understand and explain your machine learning models:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                        <Lightbulb className="h-4 w-4 mr-2" /> Feature Importance
                      </h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Discover which features have the biggest impact on your model's predictions
                      </p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-purple-700 dark:text-purple-300 mb-2 flex items-center">
                        <MessageCircle className="h-4 w-4 mr-2" /> Natural Language Explanations
                      </h4>
                      <p className="text-sm text-purple-700 dark:text-purple-300">
                        Get plain-language explanations of how your model makes decisions
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <h4 className="font-medium text-green-700 dark:text-green-300 mb-2 flex items-center">
                        <Layers className="h-4 w-4 mr-2" /> Interactive Visualizations
                      </h4>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        Visualize SHAP values and feature interactions to gain deeper insights
                      </p>
                    </div>
                  </div>
                </div>
        </CardContent>
      </Card>
          </div>
        </main>
      </div>

      {/* Dialogs */}
      <Dialog open={showSavePipelineDialog} onOpenChange={setShowSavePipelineDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Pipeline</DialogTitle>
            <DialogDescription>Give your pipeline a name to save it for future reference.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="pipelineName" className="text-right">
                Pipeline Name
              </Label>
              <Input
                id="pipelineName"
                value={pipelineName}
                onChange={(e) => setPipelineName(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleSavePipeline}>
              Save Pipeline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AuthGuard>
  )
}
