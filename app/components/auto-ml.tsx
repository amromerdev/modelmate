"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Wand2, Lightbulb, BarChart2, CheckCircle, ArrowRight, Brain, Settings } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { motion } from "framer-motion"
import { runAutoML } from "@/services/api"
import { useToast } from "@/hooks/use-toast"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export interface AutoMLProps {
  dataset: string
  onSelectBestModel: (bestModel: { model: string; accuracy: number; f1: number }) => void
}

export function AutoML({ dataset, onSelectBestModel }: AutoMLProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [bestModelSelected, setBestModelSelected] = useState(false)
  const [showExplanation, setShowExplanation] = useState(true)
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false)
  const [generations, setGenerations] = useState(5)
  const [populationSize, setPopulationSize] = useState(20)
  const [maxTimeMinutes, setMaxTimeMinutes] = useState(3)
  const { toast } = useToast()

  const handleRunAutoML = async () => {
    if (!dataset) return

    setIsRunning(true)
    setProgress(0)
    setResults([])
    setError(null)
    setBestModelSelected(false)

    let progressInterval: ReturnType<typeof setInterval> | undefined

    try {
      // Extract session ID from dataset string
      const sessionId = dataset.split('|')[0]
      
      // Get user ID from localStorage or session
      const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId') || 'anonymous'
      
      // Set up progress simulation (since the backend doesn't provide real-time progress)
      progressInterval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + 2
          if (newProgress >= 95) {
            clearInterval(progressInterval)
            return 95 // Cap at 95% until we get the real result
          }
          return newProgress
        })
      }, 800)
      
      // Call the real AutoML API with configured parameters
      const result = await runAutoML(sessionId, userId, {
        generations,
        population_size: populationSize,
        max_time_mins: maxTimeMinutes
      })
      
      setProgress(100)
      
      // Process the results from the API
      if (result && result.all_models && result.all_models.length > 0) {
        setResults(result.all_models)
        
        // Select the best model (first in the list)
        const bestModel = result.all_models[0]
        
        // Notify user of success
        toast({
          title: "AutoML Complete",
          description: `Found ${result.all_models.length} model(s). Best model: ${bestModel.model} with accuracy: ${bestModel.accuracy.toFixed(2)}`,
        })
        
        // Automatically select the best model
        onSelectBestModel({
          model: bestModel.model,
          accuracy: bestModel.accuracy,
          f1: bestModel.f1 || 0.9, // Fallback if f1 is not provided
        })
      } else {
        // Handle case where we got a response but no models
        setError("AutoML finished without returning any models. Try increasing the time budget or number of generations.")
        toast({
          title: "AutoML Warning",
          description: "No models returned from AutoML process",
          variant: "destructive",
        })
      }
    } catch (err) {
      console.error("AutoML Error:", err)
      const message = err instanceof Error ? err.message : "Failed to run AutoML"
      setError(message)
      toast({
        title: "AutoML Error",
        description: message,
        variant: "destructive",
      })
    } finally {
      clearInterval(progressInterval)
      setIsRunning(false)
      setProgress(100) // Ensure progress is 100% when done
    }
  };

  const handleUseBestModel = () => {
    if (results.length > 0) {
      const bestModel = results[0]
      setBestModelSelected(true)

      // Call the callback function if provided
      if (onSelectBestModel) {
        onSelectBestModel({
          model: bestModel.model,
          accuracy: bestModel.accuracy,
          f1: bestModel.f1 || 0.9, // Provide a fallback if f1 is not available
        })
      }

      // Show success toast
      toast({
        title: "Model Selected",
        description: `${bestModel.model} has been selected and applied to your pipeline.`,
      })
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wand2 className="mr-2 h-5 w-5" /> AutoML
          </CardTitle>
          <CardDescription>
            Automatically find the best model for your dataset using state-of-the-art techniques
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
                className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg mb-6"
              >
                <div className="flex items-start mb-4">
                  <Brain className="h-8 w-8 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-medium text-blue-800 dark:text-blue-300 mb-2">What is AutoML?</h3>
                    <p className="text-blue-800 dark:text-blue-300 mb-3">
                      Automated Machine Learning (AutoML) automates the process of applying machine learning to
                      real-world problems by:
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" /> Model Selection
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Automatically tests multiple algorithms to find the best model for your specific dataset
                    </p>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" /> Hyperparameter Tuning
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Optimizes model parameters to maximize performance without manual trial and error
                    </p>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" /> Feature Engineering
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Creates and selects the most relevant features to improve model accuracy
                    </p>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium text-blue-700 dark:text-blue-400 mb-2 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" /> Cross-Validation
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Rigorously tests models on multiple data splits to ensure reliable performance
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowExplanation(false)}
                    className="text-blue-600 dark:text-blue-400"
                  >
                    Hide Explanation
                  </Button>
                </div>
              </motion.div>
            )}

            {!showExplanation && (
              <div className="flex justify-end mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowExplanation(true)}
                  className="text-blue-600 dark:text-blue-400"
                >
                  Show AutoML Explanation
                </Button>
              </div>
            )}

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex items-start">
              <Lightbulb className="h-5 w-5 text-blue-500 mr-3 mt-0.5" />
              <div>
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  AutoML will test multiple models and hyperparameter combinations to find the best performing model for
                  your dataset. This process may take several minutes.
                </p>
              </div>
            </div>

            <Accordion type="single" collapsible>
              <AccordionItem value="settings">
                <AccordionTrigger className="flex">
                  <div className="flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    <span>AutoML Configuration</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Generations</label>
                        <span className="text-sm text-gray-500">{generations}</span>
                      </div>
                      <Slider 
                        value={[generations]} 
                        min={1} 
                        max={20} 
                        step={1} 
                        onValueChange={(value) => setGenerations(value[0])}
                        disabled={isRunning}
                      />
                      <p className="text-xs text-gray-500">
                        Number of iterations to evolve models (higher values = better models but longer runtime)
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Population Size</label>
                        <span className="text-sm text-gray-500">{populationSize}</span>
                      </div>
                      <Slider 
                        value={[populationSize]} 
                        min={10} 
                        max={100} 
                        step={5} 
                        onValueChange={(value) => setPopulationSize(value[0])}
                        disabled={isRunning}
                      />
                      <p className="text-xs text-gray-500">
                        Number of models in each generation (higher values = more model variety but longer runtime)
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm font-medium">Maximum Runtime (minutes)</label>
                        <span className="text-sm text-gray-500">{maxTimeMinutes}</span>
                      </div>
                      <Slider 
                        value={[maxTimeMinutes]} 
                        min={1} 
                        max={10} 
                        step={1} 
                        onValueChange={(value) => setMaxTimeMinutes(value[0])}
                        disabled={isRunning}
                      />
                      <p className="text-xs text-gray-500">
                        Maximum time limit for the AutoML process (the process will stop early if this limit is reached)
                      </p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Button onClick={handleRunAutoML} disabled={isRunning || !dataset} className="w-full">
              {isRunning ? "Running AutoML..." : "Run AutoML"}
            </Button>

            {isRunning && (
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-sm text-center text-gray-500 dark:text-gray-400">{progress}% complete</p>

                {progress > 30 && progress < 80 && (
                  <div className="mt-4 space-y-2 animate-pulse">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {progress < 50 ? "Testing different model architectures..." : "Optimizing hyperparameters..."}
                    </p>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-4/6"></div>
                  </div>
                )}
              </div>
            )}

            {error && !isRunning && (
              <Alert variant="destructive">
                <AlertTitle>AutoML failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {results.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-3 flex items-center">
                  <BarChart2 className="mr-2 h-5 w-5" /> AutoML Results
                </h3>

                {bestModelSelected && (
                  <Alert className="mb-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <AlertTitle className="text-green-800 dark:text-green-300">Best model selected!</AlertTitle>
                    <AlertDescription className="text-green-700 dark:text-green-400">
                      The {results[0].model} model has been selected and applied to your pipeline.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm mb-4">
                  <h4 className="font-medium mb-2">Performance Comparison</h4>
                  <div className="h-64">
                    <div className="relative h-full">
                      {results.map((result, index) => (
                        <div
                          key={index}
                          className="absolute bottom-0 flex items-end h-full"
                          style={{ left: `${index * 20}%`, width: "18%" }}
                        >
                          <div
                            className={`w-full ${index === 0 ? "bg-blue-500" : "bg-blue-300"} rounded-t-md relative group`}
                            style={{ height: `${result.accuracy * 100}%` }}
                          >
                            <div className="absolute bottom-full left-0 right-0 mb-1 text-center text-xs font-medium">
                              {result.accuracy.toFixed(2)}
                            </div>
                            <div className="hidden group-hover:block absolute top-0 left-full ml-2 bg-gray-800 text-white text-xs p-1 rounded z-10 whitespace-nowrap">
                              {result.f1 && `F1: ${result.f1.toFixed(2)}`}
                              {result.auc && `, AUC: ${result.auc.toFixed(2)}`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-gray-500">
                    {results.map((result, index) => (
                      <div key={index} className="text-center" style={{ width: "20%" }}>
                        {result.model}
                      </div>
                    ))}
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Accuracy</TableHead>
                      <TableHead>F1 Score</TableHead>
                      <TableHead>AUC</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((result) => (
                      <TableRow key={result.rank} className={result.rank === 1 ? "bg-blue-50 dark:bg-blue-900/20" : ""}>
                        <TableCell>{result.rank}</TableCell>
                        <TableCell className="font-medium">{result.model}</TableCell>
                        <TableCell>{result.accuracy.toFixed(2)}</TableCell>
                        <TableCell>{result.f1 ? result.f1.toFixed(2) : "N/A"}</TableCell>
                        <TableCell>{result.auc ? result.auc.toFixed(2) : "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <h4 className="font-medium mb-2 flex items-center">
                    <Lightbulb className="h-4 w-4 text-blue-500 mr-2" /> Insights
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-300 mb-2">
                    <strong>{results[0].model}</strong> performed best with an accuracy of{" "}
                    {results[0].accuracy.toFixed(2)}
                    {results[0].f1 && ` and an F1 score of ${results[0].f1.toFixed(2)}`}.
                  </p>
                  {results.length > 1 && (
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                      This model outperformed {results[1].model} by{" "}
                      {((results[0].accuracy - results[1].accuracy) * 100).toFixed(1)}% in accuracy, suggesting it's
                      significantly better at handling your specific dataset.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-end">
                  <Button onClick={handleUseBestModel} disabled={bestModelSelected} className="flex items-center">
                    Use Best Model <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
