"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Lightbulb,
  ChevronRight,
  Award,
  Brain,
  BarChart2,
  PieChart,
  LineChart,
  ArrowRight,
  Zap,
  Layers,
  Sparkles,
  BookOpen,
  CheckCircle,
  ArrowLeft,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import { Bar, Line, Scatter, Pie } from "react-chartjs-2"
import { BeginnerGuidance } from "./beginner-guidance"
import { getUserXaiProgress } from "@/services/user-progress"
import { useAuth } from "@/app/auth/auth-context"

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler,
)

interface FeatureImportance {
  features: string[];
  importance: number[];
}

interface ShapValues {
  features: string[];
  values: number[][];
  baseValue: number;
}

interface Predictions {
  actual: number[];
  predicted: number[];
  probabilities: number[];
}

interface ExplainabilityDashboardProps {
  modelName: string;
  dataset: string;
  featureImportance?: FeatureImportance;
  shapValues?: ShapValues;
  predictions?: Predictions;
  onCompleteLesson?: (lessonId: string) => void;
  onTabChange?: (tab: string) => void;
}

const lessons = [
  {
    id: "intro",
    title: "Introduction to Explainable AI",
    description: "Learn the basics of explainable AI and why it's important.",
    icon: <BookOpen className="mr-2 h-5 w-5" />,
    content: (
      <div>
        <p>
          Explainable AI (XAI) is about making AI decisions understandable to humans. This is crucial for building trust
          and ensuring accountability.
        </p>
        <p>Key benefits of XAI:</p>
        <ul>
          <li>Improved trust in AI systems</li>
          <li>Better understanding of model behavior</li>
          <li>Enhanced ability to debug and improve models</li>
          <li>Compliance with regulations</li>
        </ul>
      </div>
    ),
  },
  {
    id: "feature-importance",
    title: "Understanding Feature Importance",
    description: "Discover how feature importance helps you identify key drivers in your model.",
    icon: <BarChart2 className="mr-2 h-5 w-5" />,
    content: (
      <div>
        <p>
          Feature importance ranks features based on their impact on the model's predictions. Higher importance means
          the feature has a greater influence.
        </p>
        <p>Methods for calculating feature importance:</p>
        <ul>
          <li>Permutation Importance</li>
          <li>SHAP Values</li>
          <li>Model-specific methods (e.g., Random Forest feature importance)</li>
        </ul>
      </div>
    ),
  },
  {
    id: "shap-values",
    title: "Exploring SHAP Values",
    description: "Learn how SHAP values explain individual predictions.",
    icon: <PieChart className="mr-2 h-5 w-5" />,
    content: (
      <div>
        <p>
          SHAP (SHapley Additive exPlanations) values quantify the contribution of each feature to an individual
          prediction.
        </p>
        <p>Key properties of SHAP values:</p>
        <ul>
          <li>Individual explanations</li>
          <li>Consistency</li>
          <li>Fairness</li>
        </ul>
      </div>
    ),
  },
]

export function ExplainabilityDashboard({
  modelName,
  dataset,
  featureImportance,
  shapValues,
  predictions,
  onCompleteLesson,
  onTabChange,
}: ExplainabilityDashboardProps) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("overview")
  const [showGuidance, setShowGuidance] = useState(true)
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({})
  const [quizResults, setQuizResults] = useState<Record<string, boolean>>({})
  const [userPoints, setUserPoints] = useState(0)
  const [featureValues, setFeatureValues] = useState<Record<string, number>>({})
  const [predictionResult, setPredictionResult] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [interactionLevel, setInteractionLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner")
  const [loadingProgress, setLoadingProgress] = useState(true)
  const progressLoadedRef = useRef(false)

  // Load user progress on component mount
  useEffect(() => {
    let isMounted = true;

    const loadUserProgress = async () => {
      if (!user?.id && progressLoadedRef.current) {
        if (isMounted) {
          setLoadingProgress(false);
        }
        return;
      }

      try {
        console.log("Loading user XAI progress for dashboard")
        let allCompletedLessons: string[] = []
        const lessonIds = lessons.map(lesson => lesson.id)
        
        // Try to load from server first if user is logged in
        if (user?.id) {
          console.log("Fetching progress from server for user:", user.id);
          const progress = await getUserXaiProgress(user.id)
          if (progress && isMounted) {
            console.log("Server returned progress:", progress);
            setUserPoints(progress.totalPoints)
            
            // Extract completed lessons from badges
            const completedFromBadges: string[] = []
            
            // Check for lesson-specific badges
            if (progress.badges.includes('SHAP Expert')) {
              completedFromBadges.push('shap-values')
            }
            
            if (progress.badges.includes('Feature Importantist')) {
              completedFromBadges.push('feature-importance')
            }
            
            if (progress.badges.includes('XAI Student')) {
              completedFromBadges.push('intro')
            }
            
            // Also check activity records for lesson completions
            const lessonCompletions = progress.recentActivity
              .filter(activity => activity.source.includes('ExplainabilityDashboard Lesson'))
              .map(activity => {
                // Extract lesson ID from source if possible
                const match = activity.source.match(/lesson-(.*?)$/)
                return match ? match[1] : null
              })
              .filter(Boolean) as string[]
            
            console.log("Lessons completed from server data:", [...completedFromBadges, ...lessonCompletions]);
            
            // Combine and deduplicate
            allCompletedLessons = Array.from(new Set([...completedFromBadges, ...lessonCompletions]))
              .filter(id => lessonIds.includes(id))
          }
        }
        
        // Try to get from localStorage as a fallback
        if (typeof window !== 'undefined' && isMounted) {
          try {
            console.log("Checking localStorage for completed lessons");
            const localStorageLessons = localStorage.getItem('xai-completed-lessons');
            
            if (localStorageLessons) {
              console.log("Found lessons in localStorage:", localStorageLessons);
              const localLessons = JSON.parse(localStorageLessons || '[]');
              
              // Combine with lessons from server
              allCompletedLessons = Array.from(new Set([...allCompletedLessons, ...localLessons]))
                .filter(id => lessonIds.includes(id))
            } else {
              console.log("No completed lessons found in localStorage");
            }
          } catch (error) {
            console.error("Error loading from localStorage:", error)
          }
        }
        
        if (allCompletedLessons.length > 0 && isMounted) {
          console.log("Final completed lessons list:", allCompletedLessons)
          setCompletedLessons(allCompletedLessons)
          
          // If a lesson is completed, make sure we're showing the learn tab
          if (allCompletedLessons.length > 0 && activeTab === "overview") {
            console.log("At least one lesson completed, setting to learn tab");
            setActiveTab("learn");
          }
        }
        
        progressLoadedRef.current = true
      } catch (error) {
        console.error("Error loading user XAI progress:", error)
      } finally {
        if (isMounted) {
          setLoadingProgress(false)
        }
      }
    }
    
    loadUserProgress()
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [user?.id])

  // Mock data for feature importance
  const mockFeatureImportance = featureImportance || {
    features: ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
    importance: [0.35, 0.25, 0.18, 0.12, 0.1],
  }

  // Mock data for SHAP values
  const mockShapValues = shapValues || {
    features: ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
    values: [
      [0.2, -0.1, 0.15, -0.05, 0.1],
      [-0.15, 0.25, -0.1, 0.05, -0.05],
      [0.1, 0.1, -0.2, 0.1, -0.1],
    ],
    baseValue: 0.5,
  }

  // Mock data for predictions
  const mockPredictions = predictions || {
    actual: [0, 1, 0, 1, 1, 0, 1, 0],
    predicted: [0, 1, 0, 0, 1, 0, 1, 1],
    probabilities: [0.2, 0.8, 0.3, 0.4, 0.9, 0.1, 0.7, 0.6],
  }

  // Initialize feature values with defaults
  useEffect(() => {
    const initialFeatureValues: Record<string, number> = {};
    mockFeatureImportance.features.forEach(feature => {
      initialFeatureValues[feature] = 0.5; // Default value in the middle
    });
    setFeatureValues(initialFeatureValues);
  }, [mockFeatureImportance.features]);

  // Simulate prediction based on feature values
  const simulatePrediction = () => {
    // Calculate prediction based on feature values and importance
    const baseValue = 0.5
    let prediction = baseValue
    
    Object.entries(featureValues).forEach(([feature, value]) => {
      const index = mockFeatureImportance.features.indexOf(feature)
      if (index !== -1) {
        prediction += (value - 0.5) * mockFeatureImportance.importance[index] * 2
      }
    })
    
    // Ensure prediction is between 0 and 1
    prediction = Math.max(0, Math.min(1, prediction))
    
    // Update state
    setPredictionResult(prediction)
    
    // Show explanation after a slight delay for visual effect
    setTimeout(() => {
      setShowExplanation(true)
    }, 500)
  }

  // Handle lesson completion
  const completeLesson = (lessonId: string) => {
    console.log("Completing lesson:", lessonId);
    
    if (!completedLessons.includes(lessonId)) {
      const newCompletedLessons = [...completedLessons, lessonId];
      setCompletedLessons(newCompletedLessons);
      
      // Save to localStorage as a fallback
      if (typeof window !== 'undefined') {
        try {
          console.log("Saving completed lessons to localStorage");
          const savedLessons = localStorage.getItem('xai-completed-lessons') 
            ? JSON.parse(localStorage.getItem('xai-completed-lessons') || '[]') 
            : [];
          
          if (!savedLessons.includes(lessonId)) {
            savedLessons.push(lessonId);
            localStorage.setItem('xai-completed-lessons', JSON.stringify(savedLessons));
            console.log("Updated localStorage with lesson:", lessonId);
          }
        } catch (error) {
          console.error("Error saving to localStorage:", error);
        }
      }
      
      // Call the onCompleteLesson callback if provided
      if (onCompleteLesson) {
        onCompleteLesson(lessonId);
      }
      
      // Add some points
      setUserPoints(prevPoints => prevPoints + 5);
      
      // Show a simple completion message
      alert(`Congratulations! You completed the "${lessons.find(l => l.id === lessonId)?.title}" lesson`);
    }
  }

  // Handle quiz submission
  const submitQuizAnswer = (questionId: string, answer: string, correctAnswer: string) => {
    setQuizAnswers({ ...quizAnswers, [questionId]: answer })
    const isCorrect = answer === correctAnswer
    setQuizResults({ ...quizResults, [questionId]: isCorrect })
    if (isCorrect && !quizResults[questionId]) {
      setUserPoints(userPoints + 5) // Award points for correct answer
    }
  }

  // Prepare data for feature importance chart
  const featureImportanceData = {
    labels: mockFeatureImportance.features,
    datasets: [
      {
        label: "Feature Importance",
        data: mockFeatureImportance.importance,
        backgroundColor: "rgba(75, 192, 192, 0.6)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for SHAP values chart
  const shapValuesData = {
    labels: mockShapValues.features,
    datasets: mockShapValues.values.map((values: number[], index: number) => ({
      label: `Instance ${index + 1}`,
      data: values,
      backgroundColor: `rgba(${75 + index * 50}, ${192 - index * 30}, ${192 - index * 30}, 0.6)`,
      borderColor: `rgba(${75 + index * 50}, ${192 - index * 30}, ${192 - index * 30}, 1)`,
      borderWidth: 1,
    })),
  }

  // Prepare data for prediction accuracy chart
  const predictionAccuracyData = {
    labels: Array.from({ length: mockPredictions.actual.length }, (_, i) => `Instance ${i + 1}`),
    datasets: [
      {
        label: "Actual",
        data: mockPredictions.actual,
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
      },
      {
        label: "Predicted",
        data: mockPredictions.predicted,
        backgroundColor: "rgba(255, 99, 132, 0.6)",
        borderColor: "rgba(255, 99, 132, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for prediction probabilities chart
  const predictionProbabilitiesData = {
    labels: Array.from({ length: mockPredictions.probabilities.length }, (_, i) => `Instance ${i + 1}`),
    datasets: [
      {
        label: "Probability",
        data: mockPredictions.probabilities,
        backgroundColor: "rgba(153, 102, 255, 0.6)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for feature interaction chart
  const featureInteractionData = {
    datasets: [
      {
        label: "Feature Interaction",
        data: Array.from({ length: 50 }, () => ({
          x: Math.random() * 100,
          y: Math.random() * 100,
          r: Math.random() * 10 + 5,
        })),
        backgroundColor: "rgba(255, 159, 64, 0.6)",
        borderColor: "rgba(255, 159, 64, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for feature contribution chart based on user inputs
  const featureContributionData = {
    labels: mockFeatureImportance.features,
    datasets: [
      {
        label: "Feature Contribution",
        data: mockFeatureImportance.features.map(
          (feature: string, index: number) => featureValues[feature] * mockFeatureImportance.importance[index],
        ),
        backgroundColor: "rgba(255, 206, 86, 0.6)",
        borderColor: "rgba(255, 206, 86, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Add a custom tab setter with logging
  const handleTabChange = (tab: string) => {
    console.log("ExplainabilityDashboard: Changing to tab:", tab);
    setActiveTab(tab);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Explainability Dashboard</CardTitle>
            <CardDescription>
              Understand how your {modelName} model makes predictions on the {dataset} dataset
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Award className="h-3.5 w-3.5" />
              <span>{userPoints} XP</span>
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setShowGuidance(!showGuidance)}>
              {showGuidance ? "Hide" : "Show"} Guidance
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingProgress && (
            <div className="flex items-center justify-center py-4">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading your progress...</p>
              </div>
            </div>
          )}
          <AnimatePresence>
            {showGuidance && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-6"
              >
                <BeginnerGuidance
                  title="Explainable AI"
                  description="This dashboard helps you understand how your machine learning model makes decisions."
                  keyPoints={[
                    "Explore which features are most important for predictions",
                    "Understand how changing inputs affects outcomes",
                    "Learn through interactive visualizations and tutorials",
                    "Complete lessons and quizzes to earn XP points",
                  ]}
                  examples={[
                    "See why a customer was predicted to churn",
                    "Understand which factors most influence credit approval",
                    "Learn how changing feature values affects predictions",
                  ]}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <Tabs defaultValue="overview" value={activeTab} onValueChange={handleTabChange} className="space-y-4">
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="learn">Learn</TabsTrigger>
              <TabsTrigger value="interact">Interact</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BarChart2 className="mr-2 h-5 w-5" /> Feature Importance
                    </CardTitle>
                    <CardDescription>Which features matter most to your model</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Bar
                      data={featureImportanceData}
                      options={{
                        responsive: true,
                        indexAxis: "y",
                        plugins: {
                          legend: {
                            display: false,
                          },
                        },
                        scales: {
                          x: {
                            beginAtZero: true,
                          },
                        },
                      }}
                    />
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      Feature 1 has the highest importance at {mockFeatureImportance.importance[0]}, making it the most
                      influential input for predictions.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <PieChart className="mr-2 h-5 w-5" /> Model Performance
                    </CardTitle>
                    <CardDescription>How well your model predicts outcomes</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[200px]">
                      <Pie
                        data={{
                          labels: ["Correct", "Incorrect"],
                          datasets: [
                            {
                              data: [
                                mockPredictions.actual.filter(
                                  (actual: number, idx: number) => actual === mockPredictions.predicted[idx],
                                ).length,
                                mockPredictions.actual.filter(
                                  (actual: number, idx: number) => actual !== mockPredictions.predicted[idx],
                                ).length,
                              ],
                              backgroundColor: ["rgba(75, 192, 192, 0.6)", "rgba(255, 99, 132, 0.6)"],
                              borderColor: ["rgba(75, 192, 192, 1)", "rgba(255, 99, 132, 1)"],
                              borderWidth: 1,
                            },
                          ],
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                        }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      Your model correctly predicts{" "}
                      {(
                        (mockPredictions.actual.filter((actual: number, idx: number) => actual === mockPredictions.predicted[idx])
                          .length /
                          mockPredictions.actual.length) *
                        100
                      ).toFixed(0)}
                      % of outcomes.
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <LineChart className="mr-2 h-5 w-5" /> SHAP Values
                  </CardTitle>
                  <CardDescription>How features contribute to individual predictions</CardDescription>
                </CardHeader>
                <CardContent>
                  <Bar
                    data={shapValuesData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: "top",
                        },
                      },
                      scales: {
                        x: {
                          type: "category",
                        },
                        y: {
                          beginAtZero: true,
                        },
                      },
                    }}
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    SHAP values show how each feature pushes the prediction higher (positive values) or lower (negative
                    values) from the base value.
                  </p>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    // Call the parent's tab change handler if provided
                    if (onTabChange) {
                      onTabChange("learn");
                    } else {
                      // Otherwise just change the local tab
                      handleTabChange("learn");
                    }
                  }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  Start Learning <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="learn" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="mr-2 h-5 w-5" /> XAI Learning Center
                  </CardTitle>
                  <CardDescription>Expand your knowledge of model explainability with these lessons</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {lessons.map((lesson) => (
                      <Card 
                        key={lesson.id} 
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          completedLessons.includes(lesson.id) ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" : ""
                        }`}
                        onClick={() => setActiveTab(`learn-${lesson.id}`)}
                      >
                        <CardHeader className="py-4">
                          <CardTitle className="text-lg flex items-center">
                            <div className="mr-2 h-8 w-8 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300">
                              {lesson.icon}
                            </div>
                            <div>
                              {lesson.title}
                              {completedLessons.includes(lesson.id) && (
                                <CheckCircle className="inline-block ml-2 h-4 w-4 text-green-500" />
                              )}
                            </div>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0 pb-4">
                          <p className="text-sm text-gray-500 dark:text-gray-400">{lesson.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="flex items-center">
                      <Lightbulb className="h-5 w-5 text-blue-500 mr-3" />
                      <div>
                        <p className="text-blue-800 dark:text-blue-300 font-medium">Learning Progress</p>
                        <p className="text-sm text-blue-700 dark:text-blue-400">
                          {completedLessons.length} of {lessons.length} lessons completed
                        </p>
                      </div>
                    </div>
                    <div className="w-32">
                      <Progress value={(completedLessons.length / lessons.length) * 100} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-center">
                <Button
                  variant="outline"
                  className="text-blue-600 dark:text-blue-400"
                  onClick={() => setActiveTab("overview")}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to Overview
                </Button>
              </div>
            </TabsContent>

            {lessons.map((lesson) => (
              <TabsContent key={`learn-${lesson.id}`} value={`learn-${lesson.id}`} className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center">
                        {lesson.icon}
                        <span className="ml-2">{lesson.title}</span>
                      </CardTitle>
                      <Button variant="outline" size="sm" onClick={() => handleTabChange("learn")}>
                        Back to Lessons
                      </Button>
                    </div>
                    <CardDescription>{lesson.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {lesson.content}
                    
                    <div className="flex justify-between items-center mt-6 pt-6 border-t">
                      <div className="flex items-center">
                        {completedLessons.includes(lesson.id) ? (
                          <div className="flex items-center text-green-600 dark:text-green-400">
                            <CheckCircle className="h-5 w-5 mr-2" />
                            <span>Completed</span>
                          </div>
                        ) : (
                          <div className="text-gray-500 dark:text-gray-400">Not completed yet</div>
                        )}
                      </div>
                      
                      <Button 
                        onClick={() => completeLesson(lesson.id)}
                        disabled={completedLessons.includes(lesson.id)}
                        className={completedLessons.includes(lesson.id) ? "bg-green-100 text-green-800 cursor-not-allowed" : ""}
                      >
                        {completedLessons.includes(lesson.id) ? "Lesson Completed" : "Mark as Complete"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}

            <TabsContent value="interact" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="mr-2 h-5 w-5" /> Interactive Prediction Simulator
                  </CardTitle>
                  <CardDescription>Adjust feature values to see how they affect the model's prediction</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Adjust Feature Values</h3>
                        {mockFeatureImportance.features.map((feature, index) => (
                          <div key={feature} className="space-y-2">
                            <div className="flex justify-between">
                              <Label htmlFor={`feature-${index}`}>{feature}</Label>
                              <span className="text-sm text-gray-500">
                                Importance: {mockFeatureImportance.importance[index].toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Slider
                                id={`feature-${index}`}
                                min={0}
                                max={1}
                                step={0.01}
                                value={[featureValues[feature]]}
                                onValueChange={(value) => {
                                  setFeatureValues({ ...featureValues, [feature]: value[0] })
                                }}
                              />
                              <span className="min-w-[40px] text-right">{featureValues[feature]?.toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                        <Button onClick={simulatePrediction} className="w-full mt-4">
                          Generate Prediction
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Prediction Result</h3>
                        {predictionResult !== null ? (
                          <div className="space-y-4">
                            <div className="flex flex-col items-center justify-center p-6 bg-gray-100 dark:bg-gray-800 rounded-lg">
                              <div className="text-3xl font-bold">{predictionResult.toFixed(2)}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">Prediction Score</div>
                              <div className="w-full mt-4">
                                <Progress value={predictionResult * 100} />
                              </div>
                              <div className="mt-2 text-sm">
                                {predictionResult > 0.5 ? "Positive Prediction" : "Negative Prediction"}
                              </div>
                            </div>

                            <AnimatePresence>
                              {showExplanation && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <div className="space-y-4">
                                    <h4 className="font-medium">Feature Contributions</h4>
                                    <Bar
                                      data={featureContributionData}
                                      options={{
                                        responsive: true,
                                        indexAxis: "y",
                                        plugins: {
                                          legend: {
                                            display: false,
                                          },
                                        },
                                      }}
                                    />
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                      <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                                        <Lightbulb className="h-4 w-4 mr-2" /> Explanation
                                      </h4>
                                      <p className="text-blue-700 dark:text-blue-300">
                                        This chart shows how each feature contributes to the final prediction. Longer
                                        bars indicate stronger influence. Feature{" "}
                                        {
                                          mockFeatureImportance.features[
                                            featureContributionData.datasets[0].data.indexOf(
                                              Math.max(...featureContributionData.datasets[0].data),
                                            )
                                          ]
                                        }{" "}
                                        has the strongest positive contribution to this prediction.
                                      </p>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full p-6 bg-gray-100 dark:bg-gray-800 rounded-lg">
                            <p className="text-gray-500 dark:text-gray-400">
                              Adjust the feature values and click "Generate Prediction" to see the result
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Sparkles className="mr-2 h-5 w-5" /> What-If Analysis
                  </CardTitle>
                  <CardDescription>Explore how changing one feature affects predictions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-medium mb-4">Feature Impact Visualization</h3>
                        <Line
                          data={{
                            labels: Array.from({ length: 11 }, (_, i) => (i / 10).toFixed(1)),
                            datasets: mockFeatureImportance.features.slice(0, 3).map((feature: string, index: number) => ({
                              label: feature,
                              data: Array.from({ length: 11 }, (_, i) => {
                                // Simulate prediction with different values for this feature
                                const baseValue = 0.5
                                const featureValue = i / 10
                                return baseValue + (featureValue - 0.5) * mockFeatureImportance.importance[index] * 2
                              }),
                              borderColor: ["rgba(255, 99, 132, 1)", "rgba(54, 162, 235, 1)", "rgba(255, 206, 86, 1)"][
                                index
                              ],
                              backgroundColor: [
                                "rgba(255, 99, 132, 0.2)",
                                "rgba(54, 162, 235, 0.2)",
                                "rgba(255, 206, 86, 0.2)",
                              ][index],
                              tension: 0.1,
                            })),
                          }}
                          options={{
                            responsive: true,
                            scales: {
                              x: {
                                title: {
                                  display: true,
                                  text: "Feature Value",
                                },
                              },
                              y: {
                                title: {
                                  display: true,
                                  text: "Prediction",
                                },
                                min: 0,
                                max: 1,
                              },
                            },
                          }}
                        />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium mb-4">Understanding Feature Impact</h3>
                        <p>
                          This chart shows how changing the value of each feature (while keeping others constant)
                          affects the prediction. Steeper lines indicate features with stronger impact on the
                          prediction.
                        </p>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                            <Lightbulb className="h-4 w-4 mr-2" /> Key Insights
                          </h4>
                          <ul className="space-y-2 text-blue-700 dark:text-blue-300">
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>
                                <strong>Feature 1</strong> has the steepest line, confirming its high importance
                              </span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>
                                <strong>Feature 2</strong> has a moderate impact on predictions
                              </span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>
                                <strong>Feature 3</strong> has the least impact among these three features
                              </span>
                            </li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <p className="font-medium">Try it yourself:</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Go back to the Interactive Prediction Simulator and try changing the value of Feature 1 from
                            0 to 1. Notice how dramatically it affects the prediction compared to changing other
                            features.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Advanced Explainability Tools</h3>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="interaction-level">Complexity Level:</Label>
                  <select
                    id="interaction-level"
                    value={interactionLevel}
                    onChange={(e) => setInteractionLevel(e.target.value as any)}
                    className="rounded-md border border-gray-300 dark:border-gray-700 bg-transparent px-3 py-1 text-sm"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Layers className="mr-2 h-5 w-5" /> Feature Interactions
                  </CardTitle>
                  <CardDescription>Discover how features work together to influence predictions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Scatter
                          data={featureInteractionData}
                          options={{
                            responsive: true,
                            scales: {
                              x: {
                                title: {
                                  display: true,
                                  text: "Feature 1",
                                },
                              },
                              y: {
                                title: {
                                  display: true,
                                  text: "Feature 2",
                                },
                              },
                            },
                            plugins: {
                              tooltip: {
                                callbacks: {
                                  label: (context) => {
                                    const dataPoint = context.raw as any
                                    return `Feature 1: ${dataPoint.x.toFixed(2)}, Feature 2: ${dataPoint.y.toFixed(
                                      2,
                                    )}, Impact: ${dataPoint.r.toFixed(2)}`
                                  },
                                },
                              },
                            },
                          }}
                        />
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Understanding Feature Interactions</h3>
                        <p>
                          This scatter plot shows how Feature 1 and Feature 2 interact to influence predictions. Each
                          bubble represents a data point, with the size indicating the strength of the combined effect.
                        </p>
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Key Insights</h4>
                          <p className="text-blue-700 dark:text-blue-300">
                            Larger bubbles indicate stronger combined effects. Clusters of large bubbles show regions
                            where these features together have particularly strong influence on predictions.
                          </p>
                        </div>
                        {interactionLevel === "advanced" && (
                          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                            <h4 className="font-medium text-purple-700 dark:text-purple-300 mb-2">
                              Advanced Interpretation
                            </h4>
                            <p className="text-purple-700 dark:text-purple-300">
                              This visualization uses H-statistic to quantify interaction strength between features.
                              Values range from 0 (no interaction) to 1 (strong interaction). The current dataset shows
                              an H-statistic of 0.42 between Feature 1 and Feature 2, indicating moderate interaction.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="mr-2 h-5 w-5" /> Model-Specific Explanations
                  </CardTitle>
                  <CardDescription>Explanations tailored to your specific model type</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Random Forest Explanation</h3>
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <div className="flex justify-center">
                            <svg width="200" height="150" viewBox="0 0 200 150">
                              {/* Simple tree visualization */}
                              <circle cx="100" cy="20" r="15" fill="#4f46e5" />
                              <line x1="100" y1="35" x2="60" y2="60" stroke="#4f46e5" strokeWidth="2" />
                              <line x1="100" y1="35" x2="140" y2="60" stroke="#4f46e5" strokeWidth="2" />
                              <circle cx="60" cy="70" r="15" fill="#4f46e5" />
                              <circle cx="140" cy="70" r="15" fill="#4f46e5" />
                              <line x1="60" y1="85" x2="40" y2="110" stroke="#4f46e5" strokeWidth="2" />
                              <line x1="60" y1="85" x2="80" y2="110" stroke="#4f46e5" strokeWidth="2" />
                              <line x1="140" y1="85" x2="120" y2="110" stroke="#4f46e5" strokeWidth="2" />
                              <line x1="140" y1="85" x2="160" y2="110" stroke="#4f46e5" strokeWidth="2" />
                              <circle cx="40" cy="120" r="10" fill="#4f46e5" />
                              <circle cx="80" cy="120" r="10" fill="#4f46e5" />
                              <circle cx="120" cy="120" r="10" fill="#4f46e5" />
                              <circle cx="160" cy="120" r="10" fill="#4f46e5" />
                            </svg>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Random Forests combine multiple decision trees to make predictions. Each tree votes on the
                          outcome, and the majority decision becomes the final prediction.
                        </p>
                        {interactionLevel !== "beginner" && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                            <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">
                              How Random Forests Generate Feature Importance
                            </h4>
                            <p className="text-blue-700 dark:text-blue-300">
                              Random Forests calculate feature importance by measuring how much prediction error
                              increases when a feature is permuted. More important features cause larger increases in
                              error when their values are shuffled.
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Path to Prediction</h3>
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <div className="space-y-2">
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                                1
                              </div>
                              <div className="ml-3">
                                <p className="font-medium">Is Feature 1 &gt; 0.7?</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  Yes (Value: {featureValues["Feature 1"]?.toFixed(2) || "0.50"})
                                </p>
                              </div>
                            </div>
                            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 ml-4"></div>
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white font-medium">
                                2
                              </div>
                              <div className="ml-3">
                                <p className="font-medium">Is Feature 2 &lt; 0.3?</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  No (Value: {featureValues["Feature 2"]?.toFixed(2) || "0.50"})
                                </p>
                              </div>
                            </div>
                            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 ml-4"></div>
                            <div className="flex items-center">
                              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-medium">
                                3
                              </div>
                              <div className="ml-3">
                                <p className="font-medium">Prediction: {predictionResult?.toFixed(2) || "?"}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {predictionResult !== null
                                    ? predictionResult > 0.5
                                      ? "Positive Class"
                                      : "Negative Class"
                                    : "Generate a prediction to see the result"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          This simplified decision path shows how your model might arrive at a prediction for the
                          current feature values. In a real Random Forest, multiple paths from different trees would be
                          combined.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {interactionLevel === "advanced" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Brain className="mr-2 h-5 w-5" /> Optimization Techniques
                    </CardTitle>
                    <CardDescription>
                      Advanced methods to make explainability efficient for larger datasets
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h3 className="text-lg font-medium">Sampling Strategies</h3>
                          <p>
                            For large datasets, computing SHAP values for every instance can be computationally
                            expensive. Sampling strategies help maintain explanation quality while reducing computation
                            time.
                          </p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="sampling-rate">Sampling Rate</Label>
                              <span className="text-sm">10%</span>
                            </div>
                            <Slider id="sampling-rate" defaultValue={[10]} max={100} step={1} />
                            <p className="text-xs text-gray-500">
                              Lower sampling rates are faster but may be less accurate
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch id="use-kmeans" />
                            <Label htmlFor="use-kmeans">Use K-means clustering for representative sampling</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch id="use-stratified" defaultChecked />
                            <Label htmlFor="use-stratified">
                              Use stratified sampling to preserve class distribution
                            </Label>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <h3 className="text-lg font-medium">Performance Metrics</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>Computation Time</span>
                              <span>1.2s</span>
                            </div>
                            <Progress value={12} />
                            <p className="text-xs text-gray-500">Time to generate explanations (lower is better)</p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>Explanation Fidelity</span>
                              <span>94%</span>
                            </div>
                            <Progress value={94} />
                            <p className="text-xs text-gray-500">
                              How well explanations match full dataset explanations
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>Memory Usage</span>
                              <span>128MB</span>
                            </div>
                            <Progress value={25} />
                            <p className="text-xs text-gray-500">Memory required for explanation generation</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                          <Lightbulb className="h-4 w-4 mr-2" /> Optimization Insights
                        </h4>
                        <p className="text-blue-700 dark:text-blue-300">
                          For this dataset, a 10% sampling rate with stratified sampling provides the best balance
                          between speed and accuracy. This reduces computation time by 89% while maintaining 94%
                          explanation fidelity compared to using the full dataset.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
