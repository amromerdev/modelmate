"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  TreesIcon as TreeDecision,
  Network,
  GitFork,
  LineChart,
  Sigma,
  Users,
  Layers,
  HelpCircle,
  CheckCircle,
  XCircle,
  BookOpen,
  Brain,
} from "lucide-react"

interface ModelType {
  name: string
  icon: React.ReactNode
  description: string
  suitableFor: string[]
  strengths: string[]
  weaknesses: string[]
  useCases: string[]
  complexity: "Low" | "Medium" | "High"
  interpretability: "Low" | "Medium" | "High"
  visualization: React.ReactNode
}

export interface ModelSelectorProps {
  selectedDatasetType?: string
  onSelectModel: (model: string) => void
  selectedModel: string
}

export function ModelSelector({ selectedDatasetType, onSelectModel, selectedModel }: ModelSelectorProps) {
  const [activeTab, setActiveTab] = useState<string>("all")
  const [openModelInfo, setOpenModelInfo] = useState<string | null>(null)

  useEffect(() => {
    // Force a re-render when the component mounts or when selectedDatasetType changes
    if (selectedDatasetType) {
      const timer = setTimeout(() => {
        setActiveTab(activeTab) // This triggers a re-render
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [selectedDatasetType, activeTab])

  const models: ModelType[] = [
    {
      name: "Decision Tree",
      icon: <TreeDecision className="h-8 w-8 text-green-500" />,
      description: "A flowchart-like model that makes decisions based on feature values",
      suitableFor: ["classification", "regression"],
      strengths: [
        "Highly interpretable - easy to understand and explain",
        "Handles both numerical and categorical data",
        "Requires minimal data preprocessing",
      ],
      weaknesses: [
        "Prone to overfitting, especially with deep trees",
        "Can be unstable - small changes in data can lead to different trees",
        "May not capture complex relationships in data",
      ],
      useCases: ["Medical diagnosis", "Customer churn prediction", "Credit risk assessment"],
      complexity: "Low",
      interpretability: "High",
      visualization: (
        <div className="relative h-32 w-full bg-green-50 dark:bg-green-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <circle cx="90" cy="20" r="15" fill="#22c55e" />
              <line x1="90" y1="35" x2="60" y2="55" stroke="#22c55e" strokeWidth="2" />
              <line x1="90" y1="35" x2="120" y2="55" stroke="#22c55e" strokeWidth="2" />
              <circle cx="60" cy="65" r="12" fill="#86efac" />
              <circle cx="120" cy="65" r="12" fill="#bbf7d0" />
              <line x1="60" y1="77" x2="45" y2="90" stroke="#86efac" strokeWidth="2" />
              <line x1="60" y1="77" x2="75" y2="90" stroke="#86efac" strokeWidth="2" />
              <text x="90" y="24" textAnchor="middle" fill="white" fontSize="10">
                X &gt; 5?
              </text>
              <text x="60" y="69" textAnchor="middle" fill="white" fontSize="10">
                Y &gt; 3?
              </text>
              <text x="120" y="69" textAnchor="middle" fill="white" fontSize="10">
                Class B
              </text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "Random Forest",
      icon: <GitFork className="h-8 w-8 text-emerald-500" />,
      description: "An ensemble of decision trees that improves accuracy and prevents overfitting",
      suitableFor: ["classification", "regression"],
      strengths: [
        "Higher accuracy than single decision trees",
        "Less prone to overfitting",
        "Handles large datasets with high dimensionality well",
      ],
      weaknesses: [
        "Less interpretable than a single decision tree",
        "Computationally more intensive",
        "Can be slow for real-time predictions",
      ],
      useCases: ["Financial market analysis", "Healthcare diagnostics", "Image classification"],
      complexity: "Medium",
      interpretability: "Medium",
      visualization: (
        <div className="relative h-32 w-full bg-emerald-50 dark:bg-emerald-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <g transform="translate(10, 10) scale(0.6)">
                <circle cx="50" cy="20" r="10" fill="#10b981" />
                <line x1="50" y1="30" x2="35" y2="45" stroke="#10b981" strokeWidth="2" />
                <line x1="50" y1="30" x2="65" y2="45" stroke="#10b981" strokeWidth="2" />
                <circle cx="35" cy="55" r="8" fill="#34d399" />
                <circle cx="65" cy="55" r="8" fill="#6ee7b7" />
              </g>
              <g transform="translate(70, 10) scale(0.6)">
                <circle cx="50" cy="20" r="10" fill="#10b981" />
                <line x1="50" y1="30" x2="35" y2="45" stroke="#10b981" strokeWidth="2" />
                <line x1="50" y1="30" x2="65" y2="45" stroke="#10b981" strokeWidth="2" />
                <circle cx="35" cy="55" r="8" fill="#34d399" />
                <circle cx="65" cy="55" r="8" fill="#6ee7b7" />
              </g>
              <g transform="translate(130, 10) scale(0.6)">
                <circle cx="50" cy="20" r="10" fill="#10b981" />
                <line x1="50" y1="30" x2="35" y2="45" stroke="#10b981" strokeWidth="2" />
                <line x1="50" y1="30" x2="65" y2="45" stroke="#10b981" strokeWidth="2" />
                <circle cx="35" cy="55" r="8" fill="#34d399" />
                <circle cx="65" cy="55" r="8" fill="#6ee7b7" />
              </g>
              <text x="90" y="90" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="bold">
                Majority Vote
              </text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "Linear Regression",
      icon: <LineChart className="h-8 w-8 text-blue-500" />,
      description: "Predicts a continuous value based on linear relationships between features",
      suitableFor: ["regression"],
      strengths: [
        "Simple and easy to understand",
        "Computationally efficient",
        "Works well when the relationship is actually linear",
      ],
      weaknesses: [
        "Assumes a linear relationship between variables",
        "Sensitive to outliers",
        "Limited flexibility for complex patterns",
      ],
      useCases: ["House price prediction", "Sales forecasting", "Trend analysis"],
      complexity: "Low",
      interpretability: "High",
      visualization: (
        <div className="relative h-32 w-full bg-blue-50 dark:bg-blue-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <line x1="20" y1="80" x2="160" y2="80" stroke="#3b82f6" strokeWidth="2" />
              <line x1="20" y1="80" x2="20" y2="20" stroke="#3b82f6" strokeWidth="2" />
              <line x1="20" y1="70" x2="160" y2="30" stroke="#3b82f6" strokeWidth="2" />
              <circle cx="40" cy="65" r="4" fill="#93c5fd" />
              <circle cx="70" cy="55" r="4" fill="#93c5fd" />
              <circle cx="100" cy="50" r="4" fill="#93c5fd" />
              <circle cx="130" cy="40" r="4" fill="#93c5fd" />
              <text x="90" y="95" textAnchor="middle" fill="#3b82f6" fontSize="10">
                X
              </text>
              <text x="10" y="50" textAnchor="middle" fill="#3b82f6" fontSize="10">
                Y
              </text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "Logistic Regression",
      icon: <Sigma className="h-8 w-8 text-indigo-500" />,
      description: "Predicts binary outcomes by estimating probabilities using a logistic function",
      suitableFor: ["classification"],
      strengths: [
        "Provides probability scores",
        "Less prone to overfitting in high dimensional datasets",
        "Computationally efficient",
      ],
      weaknesses: [
        "Assumes linear decision boundary",
        "May underperform with complex relationships",
        "Requires feature engineering for best results",
      ],
      useCases: ["Spam detection", "Disease diagnosis", "Customer conversion prediction"],
      complexity: "Low",
      interpretability: "High",
      visualization: (
        <div className="relative h-32 w-full bg-indigo-50 dark:bg-indigo-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <line x1="20" y1="80" x2="160" y2="80" stroke="#6366f1" strokeWidth="2" />
              <line x1="20" y1="80" x2="20" y2="20" stroke="#6366f1" strokeWidth="2" />
              <path d="M 20,80 Q 50,80 90,50 Q 130,20 160,20" fill="none" stroke="#6366f1" strokeWidth="2" />
              <circle cx="40" cy="75" r="4" fill="#a5b4fc" />
              <circle cx="60" cy="70" r="4" fill="#a5b4fc" />
              <circle cx="80" cy="55" r="4" fill="#a5b4fc" />
              <circle cx="100" cy="40" r="4" fill="#a5b4fc" />
              <circle cx="120" cy="30" r="4" fill="#a5b4fc" />
              <circle cx="140" cy="25" r="4" fill="#a5b4fc" />
              <text x="90" y="95" textAnchor="middle" fill="#6366f1" fontSize="10">
                X
              </text>
              <text x="10" y="50" textAnchor="middle" fill="#6366f1" fontSize="10">
                P(Y)
              </text>
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "K-Nearest Neighbors",
      icon: <Users className="h-8 w-8 text-purple-500" />,
      description: "Classifies based on the majority class of the k-nearest data points",
      suitableFor: ["classification", "regression"],
      strengths: [
        "Simple to understand and implement",
        "No training phase - new data can be added easily",
        "Effective for many practical problems",
      ],
      weaknesses: [
        "Computationally expensive for large datasets",
        "Sensitive to irrelevant features",
        "Requires feature scaling",
      ],
      useCases: ["Recommendation systems", "Handwriting recognition", "Gene expression classification"],
      complexity: "Medium",
      interpretability: "Medium",
      visualization: (
        <div className="relative h-32 w-full bg-purple-50 dark:bg-purple-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <circle cx="90" cy="50" r="30" fill="none" stroke="#a855f7" strokeWidth="1" strokeDasharray="3,3" />
              <circle cx="90" cy="50" r="5" fill="#e9d5ff" stroke="#a855f7" strokeWidth="2" />
              <circle cx="70" cy="40" r="5" fill="#d8b4fe" />
              <circle cx="110" cy="35" r="5" fill="#d8b4fe" />
              <circle cx="75" cy="70" r="5" fill="#d8b4fe" />
              <circle cx="50" cy="60" r="5" fill="#c084fc" />
              <circle cx="120" cy="65" r="5" fill="#c084fc" />
              <circle cx="40" cy="30" r="5" fill="#c084fc" />
              <circle cx="130" cy="40" r="5" fill="#c084fc" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "Neural Network",
      icon: <Network className="h-8 w-8 text-rose-500" />,
      description: "A series of algorithms that mimic the operations of a human brain to recognize patterns",
      suitableFor: ["classification", "regression", "image classification"],
      strengths: [
        "Can model complex non-linear relationships",
        "Highly flexible and adaptable",
        "Excellent for image, audio, and text data",
      ],
      weaknesses: ["Requires large amounts of data", "Computationally intensive", "Black box - difficult to interpret"],
      useCases: ["Image and speech recognition", "Natural language processing", "Autonomous vehicles"],
      complexity: "High",
      interpretability: "Low",
      visualization: (
        <div className="relative h-32 w-full bg-rose-50 dark:bg-rose-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              {/* Input layer */}
              <circle cx="30" cy="30" r="5" fill="#fda4af" />
              <circle cx="30" cy="50" r="5" fill="#fda4af" />
              <circle cx="30" cy="70" r="5" fill="#fda4af" />

              {/* Hidden layer 1 */}
              <circle cx="80" cy="20" r="5" fill="#f43f5e" />
              <circle cx="80" cy="40" r="5" fill="#f43f5e" />
              <circle cx="80" cy="60" r="5" fill="#f43f5e" />
              <circle cx="80" cy="80" r="5" fill="#f43f5e" />

              {/* Hidden layer 2 */}
              <circle cx="130" cy="30" r="5" fill="#e11d48" />
              <circle cx="130" cy="50" r="5" fill="#e11d48" />
              <circle cx="130" cy="70" r="5" fill="#e11d48" />

              {/* Connections */}
              {/* Input to Hidden 1 */}
              <line x1="35" y1="30" x2="75" y2="20" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="30" x2="75" y2="40" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="30" x2="75" y2="60" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="30" x2="75" y2="80" stroke="#fda4af" strokeWidth="1" />

              <line x1="35" y1="50" x2="75" y2="20" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="50" x2="75" y2="40" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="50" x2="75" y2="60" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="50" x2="75" y2="80" stroke="#fda4af" strokeWidth="1" />

              <line x1="35" y1="70" x2="75" y2="20" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="70" x2="75" y2="40" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="70" x2="75" y2="60" stroke="#fda4af" strokeWidth="1" />
              <line x1="35" y1="70" x2="75" y2="80" stroke="#fda4af" strokeWidth="1" />

              {/* Hidden 1 to Hidden 2 */}
              <line x1="85" y1="20" x2="125" y2="30" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="20" x2="125" y2="50" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="20" x2="125" y2="70" stroke="#f43f5e" strokeWidth="1" />

              <line x1="85" y1="40" x2="125" y2="30" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="40" x2="125" y2="50" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="40" x2="125" y2="70" stroke="#f43f5e" strokeWidth="1" />

              <line x1="85" y1="60" x2="125" y2="30" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="60" x2="125" y2="50" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="60" x2="125" y2="70" stroke="#f43f5e" strokeWidth="1" />

              <line x1="85" y1="80" x2="125" y2="30" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="80" x2="125" y2="50" stroke="#f43f5e" strokeWidth="1" />
              <line x1="85" y1="80" x2="125" y2="70" stroke="#f43f5e" strokeWidth="1" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "Support Vector Machine",
      icon: <Layers className="h-8 w-8 text-amber-500" />,
      description: "Finds the optimal boundary that separates different classes in the data",
      suitableFor: ["classification", "regression"],
      strengths: [
        "Effective in high-dimensional spaces",
        "Memory efficient",
        "Versatile through different kernel functions",
      ],
      weaknesses: [
        "Not suitable for large datasets",
        "Sensitive to parameter tuning",
        "Less effective when classes overlap significantly",
      ],
      useCases: ["Text categorization", "Image classification", "Bioinformatics"],
      complexity: "Medium",
      interpretability: "Medium",
      visualization: (
        <div className="relative h-32 w-full bg-amber-50 dark:bg-amber-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <line x1="40" y1="20" x2="140" y2="80" stroke="#f59e0b" strokeWidth="2" />
              <line x1="30" y1="25" x2="130" y2="85" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="50" y1="15" x2="150" y2="75" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3,3" />
              <circle cx="60" cy="30" r="5" fill="#fcd34d" />
              <circle cx="40" cy="40" r="5" fill="#fcd34d" />
              <circle cx="70" cy="45" r="5" fill="#fcd34d" />
              <circle cx="50" cy="50" r="5" fill="#fcd34d" />
              <circle cx="110" cy="50" r="5" fill="#fbbf24" />
              <circle cx="130" cy="60" r="5" fill="#fbbf24" />
              <circle cx="100" cy="70" r="5" fill="#fbbf24" />
              <circle cx="120" cy="75" r="5" fill="#fbbf24" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      name: "ARIMA Time Series",
      icon: <LineChart className="h-8 w-8 text-cyan-500" />,
      description: "Autoregressive Integrated Moving Average model for time series forecasting",
      suitableFor: ["time series"],
      strengths: [
        "Specifically designed for time series data",
        "Captures temporal patterns and seasonality",
        "Works well with stationary data",
      ],
      weaknesses: [
        "Requires stationary data or preprocessing",
        "Less effective with non-linear patterns",
        "May struggle with long-term forecasting",
      ],
      useCases: ["Stock price prediction", "Sales forecasting", "Weather prediction"],
      complexity: "Medium",
      interpretability: "Medium",
      visualization: (
        <div className="relative h-32 w-full bg-cyan-50 dark:bg-cyan-900/20 rounded-lg overflow-hidden">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <svg width="180" height="100" viewBox="0 0 180 100">
              <line x1="20" y1="80" x2="160" y2="80" stroke="#06b6d4" strokeWidth="2" />
              <line x1="20" y1="80" x2="20" y2="20" stroke="#06b6d4" strokeWidth="2" />
              <path
                d="M 20,60 Q 40,40 60,50 Q 80,60 100,30 Q 120,10 140,20 Q 160,30 180,20"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
              />
              <circle cx="60" cy="50" r="3" fill="#06b6d4" />
              <circle cx="100" cy="30" r="3" fill="#06b6d4" />
              <circle cx="140" cy="20" r="3" fill="#06b6d4" />
              <text x="90" y="95" textAnchor="middle" fill="#06b6d4" fontSize="10">
                Time
              </text>
              <text x="10" y="50" textAnchor="middle" fill="#06b6d4" fontSize="10">
                Value
              </text>
            </svg>
          </div>
        </div>
      ),
    },
  ]

  // Filter models based on dataset type if provided
  const filteredModels = selectedDatasetType
    ? models.filter((model) => model.suitableFor.includes(selectedDatasetType))
    : models

  // Filter models based on active tab
  const displayedModels =
    activeTab === "all"
      ? filteredModels
      : filteredModels.filter((model) => model.complexity.toLowerCase() === activeTab)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="all">All Models</TabsTrigger>
            <TabsTrigger value="low">Beginner</TabsTrigger>
            <TabsTrigger value="medium">Intermediate</TabsTrigger>
            <TabsTrigger value="high">Advanced</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedModels.map((model) => (
          <motion.div
            key={model.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card
              className={`h-full cursor-pointer transition-all hover:shadow-md ${
                selectedModel === model.name ? "border-2 border-blue-500 dark:border-blue-400" : ""
              }`}
              onClick={() => onSelectModel(model.name)}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center">
                    {model.icon}
                    <CardTitle className="ml-2">{model.name}</CardTitle>
                  </div>
                  <Badge
                    variant={
                      model.complexity === "Low" ? "outline" : model.complexity === "Medium" ? "secondary" : "default"
                    }
                  >
                    {model.complexity} Complexity
                  </Badge>
                </div>
                <CardDescription className="mt-2">{model.description}</CardDescription>
              </CardHeader>
              <CardContent className="pb-2">
                {model.visualization}
                <div className="mt-3">
                  <p className="text-sm font-medium">Best for:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {model.suitableFor.map((use) => (
                      <Badge key={use} variant="secondary" className="capitalize">
                        {use}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between pt-0">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 dark:text-blue-400"
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenModelInfo(model.name)
                      }}
                    >
                      <BookOpen className="h-4 w-4 mr-1" /> Learn More
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center text-xl">
                        {model.icon}
                        <span className="ml-2">{model.name}</span>
                      </DialogTitle>
                      <DialogDescription>{model.description}</DialogDescription>
                    </DialogHeader>
                    <div className="mt-4 space-y-4">
                      <div>
                        <h4 className="font-medium text-lg mb-2">How it works</h4>
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">{model.visualization}</div>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          {model.name === "Decision Tree" &&
                            "Decision trees split the data based on feature values, creating a tree-like model of decisions."}
                          {model.name === "Random Forest" &&
                            "Random Forest combines multiple decision trees and uses majority voting for classification or averaging for regression."}
                          {model.name === "Linear Regression" &&
                            "Linear Regression finds the best-fitting straight line through the points by minimizing the sum of squared errors."}
                          {model.name === "Logistic Regression" &&
                            "Logistic Regression uses a logistic function to model the probability of a binary outcome based on input features."}
                          {model.name === "K-Nearest Neighbors" &&
                            "KNN classifies a data point based on how its neighbors are classified, using a majority vote of its k nearest neighbors."}
                          {model.name === "Neural Network" &&
                            "Neural Networks consist of layers of interconnected nodes, each processing information and passing it to the next layer."}
                          {model.name === "Support Vector Machine" &&
                            "SVMs find the hyperplane that best divides a dataset into classes, maximizing the margin between the closest points."}
                          {model.name === "ARIMA Time Series" &&
                            "ARIMA models use past data to forecast future values in a time series, capturing trends and seasonal patterns."}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2 flex items-center">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-1" /> Strengths
                          </h4>
                          <ul className="space-y-1">
                            {model.strengths.map((strength, index) => (
                              <li key={index} className="text-sm flex items-start">
                                <span className="text-green-500 mr-1">•</span> {strength}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium mb-2 flex items-center">
                            <XCircle className="h-4 w-4 text-red-500 mr-1" /> Limitations
                          </h4>
                          <ul className="space-y-1">
                            {model.weaknesses.map((weakness, index) => (
                              <li key={index} className="text-sm flex items-start">
                                <span className="text-red-500 mr-1">•</span> {weakness}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Common Use Cases</h4>
                        <ul className="space-y-1">
                          {model.useCases.map((useCase, index) => (
                            <li key={index} className="text-sm flex items-start">
                              <span className="text-blue-500 mr-1">•</span> {useCase}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                        <h4 className="font-medium mb-2 flex items-center">
                          <HelpCircle className="h-4 w-4 text-blue-500 mr-1" /> When to use {model.name}
                        </h4>
                        <p className="text-sm text-blue-800 dark:text-blue-300">
                          {model.name === "Decision Tree" &&
                            "Use Decision Trees when you need a model that's easy to interpret and explain. They're great for initial data exploration and when you need to make quick decisions based on a few features."}
                          {model.name === "Random Forest" &&
                            "Use Random Forest when you need higher accuracy than a single decision tree and are less concerned about interpretability. It's excellent for handling large datasets with many features."}
                          {model.name === "Linear Regression" &&
                            "Use Linear Regression when you're predicting a continuous value and have reason to believe the relationship between variables is linear. It's ideal for simple forecasting tasks."}
                          {model.name === "Logistic Regression" &&
                            "Use Logistic Regression for binary classification problems, especially when you need probability estimates and an understanding of feature importance."}
                          {model.name === "K-Nearest Neighbors" &&
                            "Use KNN when you have a small to medium-sized dataset and want a simple, intuitive algorithm. It's particularly useful when the decision boundary is irregular."}
                          {model.name === "Neural Network" &&
                            "Use Neural Networks when you have complex patterns in large datasets, especially for image, audio, or text data where traditional algorithms struggle."}
                          {model.name === "Support Vector Machine" &&
                            "Use SVMs when you need a classifier that works well in high-dimensional spaces and when you have a clear margin of separation between classes."}
                          {model.name === "ARIMA Time Series" &&
                            "Use ARIMA models when you have time-dependent data and want to forecast future values based on past trends and seasonality."}
                        </p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {selectedModel === model.name && (
                  <Badge
                    variant="outline"
                    className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-300 dark:border-blue-700"
                  >
                    Selected
                  </Badge>
                )}
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
