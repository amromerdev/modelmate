"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Brain, ArrowLeft, Lightbulb, MessageSquare, Gamepad2, RefreshCw } from "lucide-react"
import Link from "next/link"
import { XAILearningGame } from "../components/xai-learning-game"
import { NaturalLanguageExplanation } from "../components/natural-language-explanation"
import { ShapVisualization } from "../components/shap-visualization"
import { FeatureInteraction } from "../components/feature-interaction"
import { ExplainabilityDashboard } from "../components/explainability-dashboard"
import { useToast } from "@/components/ui/use-toast"
import { fetchShapValues, fetchCounterfactuals } from "@/services/api"
import { useParams, useSearchParams } from "next/navigation"
import { saveXaiPoints, getUserXaiProgress } from "@/services/user-progress"
import { useAuth } from "@/app/auth/auth-context"
import { XaiProfile } from "../components/xai-profile"

export default function ExplainabilityPage() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [userPoints, setUserPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  
  // Get pipeline and session IDs from URL parameters
  const pipelineId = searchParams?.get('pipelineId') || ''
  const sessionId = searchParams?.get('sessionId') || ''
  const modelName = searchParams?.get('modelName') || 'Model'
  const datasetName = searchParams?.get('datasetName') || 'Dataset'
  
  // State for real data
  const [shapData, setShapData] = useState<any>(null)
  const [counterfactualData, setCounterfactualData] = useState<any>(null)
  
  // Fallback mock data (used only if API calls fail)
  const mockFeatures = ["Age", "Income", "Credit Score", "Employment Years", "Loan Amount"]
  const mockFeatureValues = {
    Age: 0.45,
    Income: 0.72,
    "Credit Score": 0.65,
    "Employment Years": 0.38,
    "Loan Amount": 0.51,
  }
  const mockFeatureImportance = [0.25, 0.35, 0.2, 0.1, 0.1]
  const mockShapValues = [0.15, 0.25, -0.1, 0.05, -0.15]
  const mockBaseValue = 0.5
  const mockPrediction = 0.7

  // Load user XAI progress
  useEffect(() => {
    const loadUserProgress = async () => {
      if (!user?.id) return
      
      try {
        const progress = await getUserXaiProgress(user.id)
        if (progress) {
          setUserPoints(progress.totalPoints)
        }
      } catch (err) {
        console.error("Error loading user XAI progress:", err)
      }
    }
    
    loadUserProgress()
  }, [user?.id])

  // Fetch data from backend when component mounts
  useEffect(() => {
    const loadExplainabilityData = async () => {
      if (!pipelineId || !sessionId) {
        setLoading(false)
        return
      }
      
      setLoading(true)
      setError(null)
      
      try {
        // Fetch SHAP values
        const shapResponse = await fetchShapValues(pipelineId, sessionId)
        setShapData(shapResponse)
        
        // Fetch counterfactual examples
        const counterfactualResponse = await fetchCounterfactuals(pipelineId, sessionId)
        setCounterfactualData(counterfactualResponse)
        
        setLoading(false)
      } catch (err) {
        console.error("Error loading explainability data:", err)
        const reason = err instanceof Error ? err.message : "Unknown error"
        setError(`Failed to load explainability data (${reason}). Showing mock data instead.`)
        toast({
          title: "Error loading data",
          description: reason,
          variant: "destructive",
        })
        setLoading(false)
      }
    }
    
    loadExplainabilityData()
  }, [pipelineId, sessionId, toast])

  // Handle game completion
  const handleGameComplete = async (points: number) => {
    console.log("Game completed with points:", points);
    setUserPoints((prevPoints) => prevPoints + points);
    
    // Save the points to Supabase if user is logged in
    if (user?.id) {
      try {
        const gameId = `game-${Date.now()}`
        const badges = points >= 350 ? ['XAI Champion'] : 
                        points >= 250 ? ['Explanation Master'] : 
                        points >= 150 ? ['Feature Detective'] : 
                        ['XAI Novice']
                        
        const result = await saveXaiPoints(
          user.id,
          points,
          'XAI Learning Game',
          badges,
          gameId
        )
        
        if (!result.success) {
          console.error("Error saving XAI points:", result.error)
          toast({
            title: "Error saving progress",
            description: "Your points were earned but couldn't be saved",
            variant: "destructive",
          })
        }
      } catch (err) {
        console.error("Error in handleGameComplete:", err)
        toast({
          title: "Error saving progress",
          description: err instanceof Error ? err.message : "Your points were earned but couldn't be saved",
          variant: "destructive",
        })
      }
    } else {
      toast({
        title: "Progress not saved",
        description: "Log in to save your XAI points and track your progress",
        variant: "default",
      })
    }
    
    toast({
      title: "Learning complete!",
      description: `You earned ${points} XAI points.`,
    });
  }
  
  // Debug tab changes
  const handleTabChange = (newTab: string) => {
    console.log("ExplainabilityPage: Changing to tab:", newTab);
    // First update the UI state
    setActiveTab(newTab);
    
    // If switching to learn tab, make sure we have correct debug info
    if (newTab === "learn") {
      console.log("ExplainabilityPage: Switching to learn tab with XaiProfile visibility:", 
        document.querySelectorAll('.learn-tab-content').length > 0 ? "visible" : "not found");
    }
  }
  
  // Prepare data for components, using real data if available, fallback to mock data otherwise
  const features = shapData?.feature_names || mockFeatures
  const featureImportance = shapData?.feature_importance || mockFeatureImportance
  const shapValues = shapData?.shap_values?.[0] || mockShapValues
  const baseValue = shapData?.base_value || mockBaseValue
  const featureValues = counterfactualData?.instance?.feature_values || mockFeatureValues
  const prediction = counterfactualData?.instance?.prediction || mockPrediction
  
  // Prepare multiple SHAP values for visualization (for multiple instances)
  const multipleShapValues = shapData?.shap_values || [mockShapValues, mockShapValues.map((v: number) => v * 0.8), mockShapValues.map((v: number) => v * 1.2)]
  
  // Prepare predictions data
  const predictions = {
    actual: counterfactualData?.instance?.actual_class !== undefined 
      ? Array(8).fill(counterfactualData.instance.actual_class) 
      : [0, 1, 0, 1, 1, 0, 1, 0],
    predicted: counterfactualData?.instance?.prediction !== undefined
      ? Array(8).fill(counterfactualData.instance.prediction)
      : [0, 1, 0, 0, 1, 0, 1, 1],
    probabilities: counterfactualData?.instance?.probabilities || [0.2, 0.8, 0.3, 0.4, 0.9, 0.1, 0.7, 0.6],
  }

  // Debug function to reset progress
  const handleResetProgress = () => {
    if (typeof window !== 'undefined') {
      try {
        console.log("Resetting XAI progress in localStorage");
        localStorage.removeItem('xai-completed-lessons');
        localStorage.removeItem('xai-game-state');
        
        // Reload the page to apply changes
        window.location.reload();
      } catch (error) {
        console.error("Error resetting progress:", error);
      }
    }
  }

  const fallbackData = {
    featureImportance: {
      features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5'],
      importance: [0.35, 0.25, 0.18, 0.12, 0.1]
    },
    shapValues: {
      features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5'],
      values: [0.15, 0.12, 0.08, 0.05, 0.03]
    },
    predictions: {
      actual: [0, 1, 0, 1, 0],
      predicted: [0, 1, 0, 1, 0]
    }
  }

  const prepareData = () => {
    return {
      featureImportance: shapData?.feature_importance || fallbackData.featureImportance,
      shapValues: shapData?.shap_values || fallbackData.shapValues,
      predictions: predictions
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/dashboard">
            <Button variant="ghost" className="mr-4">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Model Explainability</h1>
        </div>
        <div className="flex items-center gap-2">
          {userPoints > 0 && (
            <div className="bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
              {userPoints} XAI Points Earned
            </div>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleResetProgress}
            className="flex items-center gap-1"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset Progress
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading explainability data...</p>
          </div>
        </div>
      ) : (
        <Tabs defaultValue="dashboard" value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto">
            <TabsTrigger value="dashboard" className="flex items-center">
              <Brain className="mr-2 h-4 w-4" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="learn" className="flex items-center">
              <Gamepad2 className="mr-2 h-4 w-4" /> Learn XAI
            </TabsTrigger>
            <TabsTrigger value="explain" className="flex items-center">
              <MessageSquare className="mr-2 h-4 w-4" /> Explanations
            </TabsTrigger>
            <TabsTrigger value="visualize" className="flex items-center">
              <Lightbulb className="mr-2 h-4 w-4" /> Visualizations
            </TabsTrigger>
          </TabsList>

          {error && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-4 mb-4">
              <p className="text-yellow-800 dark:text-yellow-200">{error}</p>
            </div>
          )}

          <TabsContent value="dashboard" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Explainability Overview</CardTitle>
                <CardDescription>
                  Understand how your models make decisions and gain insights into their behavior
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ExplainabilityDashboard
                  modelName={modelName}
                  dataset={datasetName}
                  featureImportance={prepareData().featureImportance}
                  shapValues={prepareData().shapValues}
                  predictions={prepareData().predictions}
                  onCompleteLesson={(lessonId) => {
                    setUserPoints((prevPoints) => prevPoints + 5)
                    
                    // Save points to Supabase if user is logged in
                    if (user?.id) {
                      saveXaiPoints(
                        user.id,
                        5,
                        'ExplainabilityDashboard Lesson',
                        [lessonId === 'shap-values' ? 'SHAP Expert' : 
                         lessonId === 'feature-importance' ? 'Feature Importantist' :
                         'XAI Student'],
                        `lesson-${lessonId}`
                      ).then(({ success, error: saveError }) => {
                        if (!success) {
                          console.error("Error saving lesson completion:", saveError)
                          toast({
                            title: "Error saving progress",
                            description: "Your lesson points were earned but couldn't be saved",
                            variant: "destructive",
                          })
                        }
                      })
                    }
                  }}
                  onTabChange={handleTabChange}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learn" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 learn-tab-content">
              <div className="col-span-1">
                <XaiProfile userId={user?.id} />
              </div>
              <div className="col-span-1 md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>XAI Learning Game</CardTitle>
                    <CardDescription>Learn about explainable AI concepts through interactive challenges</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <XAILearningGame onComplete={handleGameComplete} />
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="explain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Explanations</CardTitle>
                <CardDescription>
                  Get detailed explanations of your model's predictions in natural language
                </CardDescription>
              </CardHeader>
              <CardContent>
                <NaturalLanguageExplanation
                  modelName={modelName}
                  prediction={prediction}
                  features={features}
                  featureValues={featureValues}
                  featureImportance={featureImportance}
                  shapValues={shapValues}
                  baseValue={baseValue}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visualize" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ShapVisualization
                shapValues={multipleShapValues}
                baseValue={baseValue}
                features={features}
                onExplain={(explanation) => {
                  setActiveTab("explain")
                }}
              />

              <FeatureInteraction
                features={features}
                onGenerateInteraction={(feature1, feature2) => {
                  // In a real app, this would generate a detailed report
                  console.log(`Generating interaction report for ${feature1} and ${feature2}`)
                }}
              />
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
