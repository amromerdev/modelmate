"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, CheckCircle, XCircle, ArrowRight, Lightbulb, Trophy, Star } from "lucide-react"
import { Bar } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend
} from "chart.js"
import { getUserXaiProgress } from "@/services/user-progress"
import { useAuth } from "@/app/auth/auth-context"

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend
)

interface XAILearningGameProps {
  onComplete?: (points: number) => void
}

export function XAILearningGame({ onComplete }: XAILearningGameProps) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("challenge1")
  const [gameState, setGameState] = useState({
    challenge1: { completed: false, score: 0, maxScore: 100 },
    challenge2: { completed: false, score: 0, maxScore: 150 },
    challenge3: { completed: false, score: 0, maxScore: 200 },
  })
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({})
  const [totalPoints, setTotalPoints] = useState(0)
  const [badges, setBadges] = useState<string[]>([])
  const [gameCompleted, setGameCompleted] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(true)
  const progressLoadedRef = useRef(false)

  // Update total points when game state changes
  useEffect(() => {
    const newTotalPoints = Object.values(gameState).reduce((sum, challenge) => sum + challenge.score, 0)
    setTotalPoints(newTotalPoints)

    // Award badges based on progress
    const newBadges = []
    if (gameState.challenge1.completed) newBadges.push("XAI Novice")
    if (gameState.challenge2.completed) newBadges.push("Feature Detective")
    if (gameState.challenge3.completed) newBadges.push("Explanation Master")
    if (gameState.challenge1.completed && gameState.challenge2.completed && gameState.challenge3.completed)
      newBadges.push("XAI Champion")
    setBadges(newBadges)

    // Save progress to localStorage as a fallback
    if (typeof window !== 'undefined') {
      try {
        console.log("Saving game state to localStorage:", gameState);
        localStorage.setItem('xai-game-state', JSON.stringify(gameState));
      } catch (error) {
        console.error("Error saving game state to localStorage:", error);
      }
    }

    // Check if game is completed
    if (
      gameState.challenge1.completed &&
      gameState.challenge2.completed &&
      gameState.challenge3.completed &&
      !gameCompleted
    ) {
      setGameCompleted(true)
      if (onComplete) {
        onComplete(newTotalPoints)
      }
    }
  }, [gameState, gameCompleted, onComplete])

  // Load user progress on component mount
  useEffect(() => {
    let isMounted = true;
    
    const loadUserProgress = async () => {
      if (progressLoadedRef.current) {
        setLoadingProgress(false)
        return
      }

      try {
        let hasCompletedAnyChallenge = false
        let updatedGameState = { ...gameState }
        
        // Try to load from server if user is logged in
        if (user?.id) {
          console.log("Loading user XAI progress for learning game from server")
          const progress = await getUserXaiProgress(user.id)
          if (progress && isMounted) {
            // Check badges for completed challenges
            if (progress.badges.includes('XAI Novice')) {
              updatedGameState.challenge1 = { ...updatedGameState.challenge1, completed: true, score: updatedGameState.challenge1.maxScore }
              hasCompletedAnyChallenge = true
            }
            
            if (progress.badges.includes('Feature Detective')) {
              updatedGameState.challenge2 = { ...updatedGameState.challenge2, completed: true, score: updatedGameState.challenge2.maxScore }
              hasCompletedAnyChallenge = true
            }
            
            if (progress.badges.includes('Explanation Master')) {
              updatedGameState.challenge3 = { ...updatedGameState.challenge3, completed: true, score: updatedGameState.challenge3.maxScore }
              hasCompletedAnyChallenge = true
            }
          }
        }
        
        // Try to load from localStorage as a fallback
        if (typeof window !== 'undefined' && isMounted) {
          try {
            console.log("Attempting to load game state from localStorage");
            const localStorageState = localStorage.getItem('xai-game-state')
            
            if (localStorageState) {
              console.log("Found saved game state:", localStorageState);
              const savedState = JSON.parse(localStorageState)
              
              // Only use localStorage data for challenges not already completed from server data
              if (!updatedGameState.challenge1.completed && savedState.challenge1?.completed) {
                updatedGameState.challenge1 = savedState.challenge1
                hasCompletedAnyChallenge = true
              }
              
              if (!updatedGameState.challenge2.completed && savedState.challenge2?.completed) {
                updatedGameState.challenge2 = savedState.challenge2
                hasCompletedAnyChallenge = true
              }
              
              if (!updatedGameState.challenge3.completed && savedState.challenge3?.completed) {
                updatedGameState.challenge3 = savedState.challenge3
                hasCompletedAnyChallenge = true
              }
            } else {
              console.log("No saved game state found in localStorage");
            }
          } catch (error) {
            console.error("Error loading game state from localStorage:", error)
          }
        }
        
        // Update game state if any challenges were completed
        if (hasCompletedAnyChallenge && isMounted) {
          console.log("Updating game state with completed challenges:", updatedGameState);
          
          // Check if all challenges are completed
          const allCompleted = updatedGameState.challenge1.completed && 
                              updatedGameState.challenge2.completed && 
                              updatedGameState.challenge3.completed
          
          setGameState(updatedGameState)
          
          // If all challenges are completed, show results tab
          if (allCompleted) {
            console.log("All challenges completed, showing results tab");
            setActiveTab("results")
            setGameCompleted(true)
          }
          // Otherwise, show the next uncompleted challenge
          else if (updatedGameState.challenge1.completed && !updatedGameState.challenge2.completed) {
            console.log("Challenge 1 completed, showing challenge 2 tab");
            setActiveTab("challenge2")
          } 
          else if (updatedGameState.challenge1.completed && 
                  updatedGameState.challenge2.completed && 
                  !updatedGameState.challenge3.completed) {
            console.log("Challenges 1 and 2 completed, showing challenge 3 tab");
            setActiveTab("challenge3")
          } else {
            console.log("Some progress loaded, but staying on challenge 1 tab");
          }
          
          // Also update explanations visibility
          setShowExplanation({
            challenge1: updatedGameState.challenge1.completed,
            challenge2: updatedGameState.challenge2.completed,
            challenge3: updatedGameState.challenge3.completed
          })
        } else {
          console.log("No completed challenges found, starting from challenge 1");
        }
        
        progressLoadedRef.current = true
      } catch (error) {
        console.error("Error loading user XAI progress for learning game:", error)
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

  // Challenge 1: Feature Importance Matching
  const featureImportanceChallenge = {
    question: "Match the features to their importance values based on the chart below:",
    features: ["Age", "Income", "Education", "Employment"],
    importanceValues: [0.35, 0.25, 0.15, 0.25],
    correctAnswers: {
      Age: "0.35",
      Income: "0.25",
      Education: "0.15",
      Employment: "0.25",
    },
    explanation:
      "Feature importance tells us how much each feature contributes to the model's predictions. In this example, Age has the highest importance at 0.35, followed by Income and Employment (both 0.25), and Education (0.15).",
  }

  // Challenge 2: SHAP Value Interpretation
  const shapValueChallenge = {
    question: "For the prediction below, which features pushed it higher and which pushed it lower?",
    features: ["Age", "Income", "Education", "Employment"],
    shapValues: [0.15, -0.1, 0.05, -0.2],
    correctAnswers: {
      Age: "higher",
      Income: "lower",
      Education: "higher",
      Employment: "lower",
    },
    explanation:
      "SHAP values show how each feature contributes to a specific prediction. Positive values (Age: 0.15, Education: 0.05) push the prediction higher, while negative values (Income: -0.1, Employment: -0.2) push it lower.",
  }

  // Challenge 3: Model Comparison
  const modelComparisonChallenge = {
    question: "Based on the explainability metrics, which model would you choose and why?",
    models: [
      {
        name: "Random Forest",
        accuracy: 0.92,
        interpretability: "Medium",
        featureImportance: "Available",
        localExplanations: "Partial",
      },
      {
        name: "Linear Model",
        accuracy: 0.85,
        interpretability: "High",
        featureImportance: "Available",
        localExplanations: "Available",
      },
      {
        name: "Neural Network",
        accuracy: 0.94,
        interpretability: "Low",
        featureImportance: "Limited",
        localExplanations: "Complex",
      },
    ],
    correctAnswer: "linear_model_explainability",
    options: [
      {
        id: "neural_network_accuracy",
        text: "Neural Network, because it has the highest accuracy",
      },
      {
        id: "random_forest_balance",
        text: "Random Forest, because it balances accuracy and some explainability",
      },
      {
        id: "linear_model_explainability",
        text: "Linear Model, because high explainability is critical even with lower accuracy",
      },
    ],
    explanation:
      "When explainability is a priority, the Linear Model is often the best choice despite lower accuracy. It offers high interpretability and comprehensive explanations, which are crucial for building trust and understanding model decisions in many real-world applications.",
  }

  // Handle answer selection for Challenge 1
  const handleFeatureImportanceAnswer = (feature: string, value: string) => {
    setUserAnswers({ ...userAnswers, [feature]: value })
  }

  // Check answers for Challenge 1
  const checkFeatureImportanceAnswers = () => {
    let correctCount = 0
    const totalQuestions = Object.keys(featureImportanceChallenge.correctAnswers).length

    Object.entries(featureImportanceChallenge.correctAnswers).forEach(([feature, correctValue]) => {
      if (userAnswers[feature] === correctValue) {
        correctCount++
      }
    })

    const score = Math.round((correctCount / totalQuestions) * gameState.challenge1.maxScore)
    setGameState({
      ...gameState,
      challenge1: { ...gameState.challenge1, completed: true, score },
    })
    setShowExplanation({ ...showExplanation, challenge1: true })
  }

  // Handle answer selection for Challenge 2
  const handleShapValueAnswer = (feature: string, direction: string) => {
    setUserAnswers({ ...userAnswers, [`shap_${feature}`]: direction })
  }

  // Check answers for Challenge 2
  const checkShapValueAnswers = () => {
    let correctCount = 0
    const totalQuestions = Object.keys(shapValueChallenge.correctAnswers).length

    Object.entries(shapValueChallenge.correctAnswers).forEach(([feature, correctValue]) => {
      if (userAnswers[`shap_${feature}`] === correctValue) {
        correctCount++
      }
    })

    const score = Math.round((correctCount / totalQuestions) * gameState.challenge2.maxScore)
    setGameState({
      ...gameState,
      challenge2: { ...gameState.challenge2, completed: true, score },
    })
    setShowExplanation({ ...showExplanation, challenge2: true })
  }

  // Handle answer selection for Challenge 3
  const handleModelComparisonAnswer = (optionId: string) => {
    setUserAnswers({ ...userAnswers, modelComparison: optionId })
  }

  // Check answer for Challenge 3
  const checkModelComparisonAnswer = () => {
    const isCorrect = userAnswers.modelComparison === modelComparisonChallenge.correctAnswer
    const score = isCorrect ? gameState.challenge3.maxScore : 0
    setGameState({
      ...gameState,
      challenge3: { ...gameState.challenge3, completed: true, score },
    })
    setShowExplanation({ ...showExplanation, challenge3: true })
  }

  // Move to next challenge
  const goToNextChallenge = () => {
    if (activeTab === "challenge1") {
      setActiveTab("challenge2")
    } else if (activeTab === "challenge2") {
      setActiveTab("challenge3")
    } else if (activeTab === "challenge3") {
      setActiveTab("results")
    }
  }

  // Prepare data for feature importance chart
  const featureImportanceData = {
    labels: featureImportanceChallenge.features,
    datasets: [
      {
        label: "Feature Importance",
        data: featureImportanceChallenge.importanceValues,
        backgroundColor: "rgba(75, 192, 192, 0.6)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Prepare data for SHAP values chart
  const shapValuesData = {
    labels: shapValueChallenge.features,
    datasets: [
      {
        label: "SHAP Values",
        data: shapValueChallenge.shapValues,
        backgroundColor: shapValueChallenge.shapValues.map((value) =>
          value > 0 ? "rgba(75, 192, 192, 0.6)" : "rgba(255, 99, 132, 0.6)",
        ),
        borderColor: shapValueChallenge.shapValues.map((value) =>
          value > 0 ? "rgba(75, 192, 192, 1)" : "rgba(255, 99, 132, 1)",
        ),
        borderWidth: 1,
      },
    ],
  }

  // Chart rendering with error boundary
  const renderChart = (chartData: any, options: any = {}) => {
    try {
      return (
        <div className="h-64 w-full">
          <Bar
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              ...options,
            }}
          />
        </div>
      );
    } catch (error) {
      console.error("Error rendering chart:", error);
      return (
        <div className="h-64 w-full flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded-md">
          <div className="text-center p-4">
            <p className="text-red-500 font-medium mb-2">Chart rendering error</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Please try refreshing the page or using a different browser.
            </p>
          </div>
        </div>
      );
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <Brain className="mr-2 h-5 w-5" /> XAI Learning Game
          </span>
          <Badge variant="outline" className="flex items-center gap-1">
            <Trophy className="h-3.5 w-3.5" />
            <span>{totalPoints} Points</span>
          </Badge>
        </CardTitle>
        <CardDescription>Learn about explainable AI through interactive challenges and earn badges</CardDescription>
      </CardHeader>
      <CardContent>
        {loadingProgress ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading your progress...</p>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="challenge1" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="challenge1">Challenge 1</TabsTrigger>
              <TabsTrigger value="challenge2" disabled={!gameState.challenge1.completed}>
                Challenge 2
              </TabsTrigger>
              <TabsTrigger value="challenge3" disabled={!gameState.challenge2.completed}>
                Challenge 3
              </TabsTrigger>
              <TabsTrigger value="results" disabled={!gameState.challenge3.completed}>
                Results
              </TabsTrigger>
            </TabsList>

            <TabsContent value="challenge1" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Challenge 1: Feature Importance</h3>
                <p>{featureImportanceChallenge.question}</p>

                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                  {renderChart(featureImportanceData, {
                    indexAxis: "y",
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      x: {
                        title: {
                          display: true,
                          text: "Importance Value",
                        },
                      },
                    },
                  })}
                </div>

                <div className="space-y-4">
                  {featureImportanceChallenge.features.map((feature) => (
                    <div key={feature} className="space-y-2">
                      <p className="font-medium">{feature} has an importance value of:</p>
                      <div className="flex flex-wrap gap-2">
                        {featureImportanceChallenge.importanceValues.map((value, valueIndex) => (
                          <Button
                            key={`${feature}-value-${valueIndex}`}
                            variant={userAnswers[feature] === value.toString() ? "default" : "outline"}
                            onClick={() => handleFeatureImportanceAnswer(feature, value.toString())}
                          >
                            {value}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {showExplanation.challenge1 && (
                  <div className={`p-4 rounded-md mt-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300`}>
                    <div className="flex items-start">
                      <Lightbulb className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Explanation</p>
                        <p className="mt-1">{featureImportanceChallenge.explanation}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4">
                {!gameState.challenge1.completed ? (
                  <Button onClick={checkFeatureImportanceAnswers}>Check Answers</Button>
                ) : (
                  <div className="flex items-center">
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                      {gameState.challenge1.score} / {gameState.challenge1.maxScore} points
                    </Badge>
                  </div>
                )}
                {gameState.challenge1.completed && (
                  <Button onClick={goToNextChallenge}>
                    Next Challenge <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </TabsContent>

            <TabsContent value="challenge2" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Challenge 2: SHAP Values</h3>
                <p>{shapValueChallenge.question}</p>

                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                  {renderChart(shapValuesData, {
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      y: {
                        title: {
                          display: true,
                          text: "SHAP Value",
                        },
                      },
                    },
                  })}
                </div>

                <div className="space-y-4">
                  {shapValueChallenge.features.map((feature) => (
                    <div key={feature} className="space-y-2">
                      <p className="font-medium">{feature} pushes the prediction:</p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant={userAnswers[`shap_${feature}`] === "higher" ? "default" : "outline"}
                          onClick={() => handleShapValueAnswer(feature, "higher")}
                        >
                          Higher
                        </Button>
                        <Button
                          variant={userAnswers[`shap_${feature}`] === "lower" ? "default" : "outline"}
                          onClick={() => handleShapValueAnswer(feature, "lower")}
                        >
                          Lower
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {showExplanation.challenge2 && (
                  <div className={`p-4 rounded-md mt-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300`}>
                    <div className="flex items-start">
                      <Lightbulb className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Explanation</p>
                        <p className="mt-1">{shapValueChallenge.explanation}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4">
                {!gameState.challenge2.completed ? (
                  <Button onClick={checkShapValueAnswers}>Check Answers</Button>
                ) : (
                  <div className="flex items-center">
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                      {gameState.challenge2.score} / {gameState.challenge2.maxScore} points
                    </Badge>
                  </div>
                )}
                {gameState.challenge2.completed && (
                  <Button onClick={goToNextChallenge}>
                    Next Challenge <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </TabsContent>

            <TabsContent value="challenge3" className="space-y-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Challenge 3: Model Selection for Explainability</h3>
                <p>{modelComparisonChallenge.question}</p>

                <div className="overflow-x-auto">
                  <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
                    <thead className="bg-gray-100 dark:bg-gray-700">
                      <tr>
                        <th className="py-2 px-4 text-left">Model</th>
                        <th className="py-2 px-4 text-left">Accuracy</th>
                        <th className="py-2 px-4 text-left">Interpretability</th>
                        <th className="py-2 px-4 text-left">Feature Importance</th>
                        <th className="py-2 px-4 text-left">Local Explanations</th>
                      </tr>
                    </thead>
                    <tbody>
                      {modelComparisonChallenge.models.map((model) => (
                        <tr key={model.name} className="border-t border-gray-200 dark:border-gray-700">
                          <td className="py-2 px-4">{model.name}</td>
                          <td className="py-2 px-4">{model.accuracy}</td>
                          <td className="py-2 px-4">{model.interpretability}</td>
                          <td className="py-2 px-4">{model.featureImportance}</td>
                          <td className="py-2 px-4">{model.localExplanations}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-4 pt-4">
                  <p className="font-medium">Which model would you choose?</p>
                  <div className="space-y-2">
                    {modelComparisonChallenge.options.map((option) => (
                      <div
                        key={option.id}
                        className={`p-3 rounded-lg border cursor-pointer ${
                          userAnswers.modelComparison === option.id
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-200 dark:border-gray-700"
                        }`}
                        onClick={() => handleModelComparisonAnswer(option.id)}
                      >
                        <p>{option.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {showExplanation.challenge3 && (
                  <div
                    className={`p-4 rounded-md mt-4 ${
                      userAnswers.modelComparison === modelComparisonChallenge.correctAnswer
                        ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                        : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300"
                    }`}
                  >
                    <div className="flex items-start">
                      {userAnswers.modelComparison === modelComparisonChallenge.correctAnswer ? (
                        <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-medium">
                          {userAnswers.modelComparison === modelComparisonChallenge.correctAnswer
                            ? "Correct!"
                            : "Not quite right"}
                        </p>
                        <p className="mt-1">{modelComparisonChallenge.explanation}</p>
                        {userAnswers.modelComparison !== modelComparisonChallenge.correctAnswer && (
                          <p className="mt-2 font-medium">
                            The best choice is:{" "}
                            {
                              modelComparisonChallenge.options.find(
                                (o) => o.id === modelComparisonChallenge.correctAnswer,
                              )?.text
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4">
                {!gameState.challenge3.completed ? (
                  <Button onClick={checkModelComparisonAnswer}>Check Answer</Button>
                ) : (
                  <div className="flex items-center">
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                      {gameState.challenge3.score} / {gameState.challenge3.maxScore} points
                    </Badge>
                  </div>
                )}
                {gameState.challenge3.completed && (
                  <Button onClick={goToNextChallenge}>
                    See Results <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </TabsContent>

            <TabsContent value="results" className="space-y-4">
              <div className="text-center py-6">
                <Trophy className="h-16 w-16 mx-auto text-yellow-500" />
                <h3 className="text-2xl font-bold mt-4">Game Completed!</h3>
                <p className="text-xl mt-2">
                  Your score: {totalPoints} /{" "}
                  {Object.values(gameState).reduce((sum, challenge) => sum + challenge.maxScore, 0)}
                </p>

                <div className="flex flex-wrap justify-center gap-2 mt-6">
                  {badges.map((badge) => (
                    <Badge
                      key={badge}
                      variant="outline"
                      className="py-2 px-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800"
                    >
                      <Star className="h-3.5 w-3.5 mr-1 text-yellow-500" />
                      {badge}
                    </Badge>
                  ))}
                </div>

                <div className="mt-8 max-w-md mx-auto">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Challenge 1: Feature Importance</span>
                      <span>
                        {gameState.challenge1.score} / {gameState.challenge1.maxScore}
                      </span>
                    </div>
                    <Progress value={(gameState.challenge1.score / gameState.challenge1.maxScore) * 100} />
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex justify-between">
                      <span>Challenge 2: SHAP Values</span>
                      <span>
                        {gameState.challenge2.score} / {gameState.challenge2.maxScore}
                      </span>
                    </div>
                    <Progress value={(gameState.challenge2.score / gameState.challenge2.maxScore) * 100} />
                  </div>

                  <div className="space-y-2 mt-4">
                    <div className="flex justify-between">
                      <span>Challenge 3: Model Selection</span>
                      <span>
                        {gameState.challenge3.score} / {gameState.challenge3.maxScore}
                      </span>
                    </div>
                    <Progress value={(gameState.challenge3.score / gameState.challenge3.maxScore) * 100} />
                  </div>
                </div>

                <div className="mt-8">
                  <Button
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    onClick={() => {
                      setActiveTab("challenge1")
                      setGameState({
                        challenge1: { completed: false, score: 0, maxScore: 100 },
                        challenge2: { completed: false, score: 0, maxScore: 150 },
                        challenge3: { completed: false, score: 0, maxScore: 200 },
                      })
                      setUserAnswers({})
                      setShowExplanation({})
                      setGameCompleted(false)
                    }}
                  >
                    Play Again
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex flex-wrap gap-2">
          {badges.map((badge) => (
            <Badge key={badge} variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
              <Star className="mr-1 h-3 w-3 text-yellow-500" /> {badge}
            </Badge>
          ))}
        </div>
        {totalPoints > 0 && (
          <div className="flex items-center">
            <span className="text-sm font-medium">
              Total Score: {totalPoints}/
              {Object.values(gameState).reduce((sum, challenge) => sum + challenge.maxScore, 0)}
            </span>
          </div>
        )}
      </CardFooter>
    </Card>
  )
}
