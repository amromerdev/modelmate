"use client"

import { Progress } from "@/components/ui/progress"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  Brain,
  Database,
  GitBranch,
  BarChart2,
  Wand2,
  Code,
  BookOpen,
  Search,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  FileText,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  Layers,
  ArrowRight,
  GitMerge,
  CheckCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"

export default function Documentation() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeSection, setActiveSection] = useState("getting-started")
  const [copied, setCopied] = useState<string | null>(null)
  const router = useRouter()

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleDashboardClick = () => {
    router.push("/dashboard")
  }

  const sections = [
    { id: "getting-started", label: "Getting Started", icon: <BookOpen className="h-5 w-5" /> },
    { id: "user-interface", label: "User Interface", icon: <Layers className="h-5 w-5" /> },
    { id: "workflow", label: "ML Workflow", icon: <GitBranch className="h-5 w-5" /> },
    { id: "features", label: "Features", icon: <Brain className="h-5 w-5" /> },
    { id: "api-reference", label: "API Reference", icon: <Code className="h-5 w-5" /> },
    { id: "faq", label: "FAQ", icon: <HelpCircle className="h-5 w-5" /> },
  ]

  const handleFAQClick = () => {
    router.push("/about")
  }

  const filteredSections = searchQuery
    ? sections.filter((section) => section.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : sections

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md dark:bg-gray-900/80 sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ModelMate
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                onClick={handleDashboardClick}
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="md:w-64 flex-shrink-0">
            <div className="sticky top-24">
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search documentation..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="font-medium">Documentation</h2>
                </div>
                <ScrollArea className="h-[calc(100vh-220px)]">
                  <div className="p-2">
                    {filteredSections.map((section) => (
                      <Button
                        key={section.id}
                        variant={activeSection === section.id ? "secondary" : "ghost"}
                        className="w-full justify-start mb-1"
                        onClick={() => {
                          if (section.id === "faq") {
                            handleFAQClick()
                          } else {
                            setActiveSection(section.id)
                          }
                        }}
                      >
                        {section.icon}
                        <span className="ml-2">{section.label}</span>
                        {activeSection === section.id && <ChevronRight className="ml-auto h-4 w-4" />}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-3xl">ModelMate Documentation</CardTitle>
                <CardDescription>
                  Complete guide to using the ModelMate machine learning platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400">
                  ModelMate is a web-based machine learning platform designed to make ML accessible without
                  requiring coding experience. This documentation provides comprehensive information on how to
                  use ModelMate effectively.
                </p>
              </CardContent>
            </Card>

            {activeSection === "getting-started" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BookOpen className="mr-2 h-5 w-5" /> Getting Started
                    </CardTitle>
                    <CardDescription>Everything you need to begin using ModelMate</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-xl font-medium mb-3">Introduction</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        ModelMate is a visual machine learning platform that allows you to build, train, and
                        evaluate ML models without writing code. It's designed for data analysts, business
                        professionals, and anyone interested in leveraging machine learning without a deep
                        technical background.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                            <Lightbulb className="h-4 w-4 mr-2" /> Key Features
                          </h4>
                          <ul className="space-y-1 text-blue-700 dark:text-blue-300">
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Visual interface for ML workflows</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Pre-curated datasets for various domains</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Automated preprocessing and model training</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Interactive visualizations and evaluations</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>AutoML for optimal model selection</span>
                            </li>
                          </ul>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-purple-700 dark:text-purple-300 mb-2 flex items-center">
                            <Lightbulb className="h-4 w-4 mr-2" /> Use Cases
                          </h4>
                          <ul className="space-y-1 text-purple-700 dark:text-purple-300">
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Predictive analytics for business decisions</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Customer segmentation and targeting</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Sales and demand forecasting</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Fraud detection and risk assessment</span>
                            </li>
                            <li className="flex items-start">
                              <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                              <span>Educational tool for learning ML concepts</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Accessing ModelMate</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        ModelMate is a web-based application that can be accessed through any modern web browser.
                        No installation is required.
                      </p>
                      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
                        <h4 className="font-medium mb-2">Login Credentials</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          For demonstration purposes, you can use the following credentials:
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="font-medium">Username:</div>
                          <div>demo</div>
                          <div className="font-medium">Password:</div>
                          <div>demo</div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Quick Start Guide</h3>
                      <ol className="space-y-4 mb-4">
                        <li className="flex items-start">
                          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-medium mr-3">
                            1
                          </div>
                          <div>
                            <h4 className="font-medium">Log in to ModelMate</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              Enter your username and password on the login screen.
                            </p>
                          </div>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-medium mr-3">
                            2
                          </div>
                          <div>
                            <h4 className="font-medium">Select a Dataset</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              Browse through the available datasets and select one that matches your use case.
                            </p>
                          </div>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-medium mr-3">
                            3
                          </div>
                          <div>
                            <h4 className="font-medium">Preprocess Your Data</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              Click the "Preprocess Data" button to automatically clean and prepare your data.
                            </p>
                          </div>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-medium mr-3">
                            4
                          </div>
                          <div>
                            <h4 className="font-medium">Select and Train a Model</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              Choose a machine learning model appropriate for your task and click "Train Model".
                            </p>
                          </div>
                        </li>
                        <li className="flex items-start">
                          <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-medium mr-3">
                            5
                          </div>
                          <div>
                            <h4 className="font-medium">Evaluate Results</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              Review the performance metrics and visualizations to understand your model's
                              effectiveness.
                            </p>
                          </div>
                        </li>
                      </ol>
                      <div className="mt-6">
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>System Requirements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium mb-2">Supported Browsers</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Google Chrome (recommended) - version 90 or higher
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Mozilla Firefox - version 88 or higher
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Microsoft Edge - version 90 or higher
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Safari - version 14 or higher
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">Hardware Recommendations</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Processor: 2 GHz dual-core or better
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Memory: 4 GB RAM minimum (8 GB recommended)
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Display: 1280 x 720 or higher resolution
                          </li>
                          <li className="flex items-center">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500" />
                            Internet: Broadband connection (1 Mbps or faster)
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeSection === "user-interface" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Layers className="mr-2 h-5 w-5" /> User Interface
                    </CardTitle>
                    <CardDescription>Understanding the ModelMate interface</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-xl font-medium mb-3">Dashboard Overview</h3>
                      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
                        <img
                          src="/placeholder.svg?height=400&width=800&text=ModelMate+Dashboard+Overview"
                          alt="ModelMate Dashboard"
                          className="w-full h-auto rounded-md"
                        />
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        The ModelMate dashboard is organized into a workflow-based interface with tabs representing
                        each step of the machine learning process. The main components are:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-3">
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 mr-3">
                              <Database className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">Dataset Tab</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                Browse, select, and explore available datasets.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 mr-3">
                              <GitBranch className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">Preprocess Tab</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                Clean and prepare your data for model training.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 mr-3">
                              <Brain className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">Train Tab</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                Select and train machine learning models.
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 mr-3">
                              <BarChart2 className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">Evaluate Tab</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                Visualize and understand model performance.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-pink-100 dark:bg-pink-900/50 text-pink-600 dark:text-pink-400 mr-3">
                              <Wand2 className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">AutoML Tab</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                Automatically find the best model for your data.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 mr-3">
                              <Code className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium">Code Snippets</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                View Python code for each step of the process.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Navigation</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        ModelMate uses a tab-based navigation system that guides you through the machine learning
                        workflow in a logical sequence. You can move between tabs by clicking on them directly or
                        using the "Next" buttons at the bottom of each section.
                      </p>
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center">
                          <Lightbulb className="h-4 w-4 mr-2" /> Navigation Tips
                        </h4>
                        <ul className="space-y-1 text-blue-700 dark:text-blue-300">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              Tabs are enabled sequentially as you complete each step of the workflow
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              Use the "Reset Pipeline" button in the top right to start over with a new dataset
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              The "Next" buttons at the bottom of each section will automatically take you to the
                              next step
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Common UI Elements</h3>
                      <div className="space-y-4">
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Cards</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Cards are used to organize content into logical sections. Each card typically
                            represents a specific function or information group.
                          </p>
                          <div className="bg-white dark:bg-gray-700 p-3 rounded-md border border-gray-200 dark:border-gray-600">
                            <div className="font-medium mb-1">Example Card</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              This is how card components appear in the interface.
                            </div>
                          </div>
                        </div>

                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Buttons</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Buttons trigger actions like processing data or training models.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button>Standard Button</Button>
                            <Button variant="outline">Outline Button</Button>
                            <Button
                              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                            >
                              Gradient Button
                            </Button>
                          </div>
                        </div>

                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Visualizations</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Charts and graphs help you understand your data and model performance.
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white dark:bg-gray-700 p-2 rounded-md border border-gray-200 dark:border-gray-600">
                              <div className="text-xs text-center mb-1">Bar Chart</div>
                              <div className="h-20 flex items-end justify-around">
                                <div className="w-4 bg-blue-500 h-10 rounded-t"></div>
                                <div className="w-4 bg-blue-500 h-16 rounded-t"></div>
                                <div className="w-4 bg-blue-500 h-8 rounded-t"></div>
                                <div className="w-4 bg-blue-500 h-12 rounded-t"></div>
                              </div>
                            </div>
                            <div className="bg-white dark:bg-gray-700 p-2 rounded-md border border-gray-200 dark:border-gray-600">
                              <div className="text-xs text-center mb-1">Pie Chart</div>
                              <div className="flex justify-center">
                                <div className="w-16 h-16 rounded-full border-8 border-blue-500 border-r-purple-500 border-b-green-500 border-l-yellow-500"></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Guidance Elements</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Tooltips, alerts, and guidance panels help you understand features and concepts.
                          </p>
                          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md border border-blue-200 dark:border-blue-800 flex items-start">
                            <Lightbulb className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0" />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                              This is an example of a guidance element that provides helpful information.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Accessibility Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      ModelMate is designed to be accessible to all users, including those with disabilities. Key
                      accessibility features include:
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                        <div>
                          <span className="font-medium">Keyboard Navigation</span>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            All features can be accessed using keyboard shortcuts and tab navigation.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                        <div>
                          <span className="font-medium">Screen Reader Support</span>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            ARIA attributes and semantic HTML ensure compatibility with screen readers.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                        <div>
                          <span className="font-medium">Color Contrast</span>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            All text meets WCAG 2.1 AA standards for color contrast.
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                        <div>
                          <span className="font-medium">Dark Mode</span>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Dark mode reduces eye strain and improves visibility for some users.
                          </p>
                        </div>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeSection === "workflow" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <GitBranch className="mr-2 h-5 w-5" /> ML Workflow
                    </CardTitle>
                    <CardDescription>Understanding the machine learning pipeline in ModelMate</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-xl font-medium mb-3">Workflow Overview</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        ModelMate guides you through a structured machine learning workflow consisting of five
                        main steps. Each step builds on the previous one to create a complete ML pipeline.
                      </p>
                      <div className="relative py-8">
                        <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
                        <div className="space-y-8">
                          <div className="flex">
                            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 z-10">
                              <Database className="h-6 w-6" />
                            </div>
                            <div className="ml-6">
                              <h4 className="text-lg font-medium">1. Dataset Selection</h4>
                              <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Choose from a variety of pre-curated datasets organized by industry and use case.
                                Each dataset comes with a description and is tagged with its appropriate use case
                                (classification, regression, etc.).
                              </p>
                            </div>
                          </div>
                          <div className="flex">
                            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 z-10">
                              <GitBranch className="h-6 w-6" />
                            </div>
                            <div className="ml-6">
                              <h4 className="text-lg font-medium">2. Data Preprocessing</h4>
                              <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Clean and prepare your data with automated preprocessing. This step handles
                                missing values, scales numerical features, encodes categorical variables, and
                                splits the data into training and testing sets.
                              </p>
                            </div>
                          </div>
                          <div className="flex">
                            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 z-10">
                              <Brain className="h-6 w-6" />
                            </div>
                            <div className="ml-6">
                              <h4 className="text-lg font-medium">3. Model Training</h4>
                              <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Select a machine learning algorithm appropriate for your task and train it on your
                                preprocessed data. ModelMate provides guidance on which models are suitable for
                                different types of problems.
                              </p>
                            </div>
                          </div>
                          <div className="flex">
                            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 z-10">
                              <BarChart2 className="h-6 w-6" />
                            </div>
                            <div className="ml-6">
                              <h4 className="text-lg font-medium">4. Model Evaluation</h4>
                              <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Visualize and understand your model's performance through interactive charts and
                                metrics. Compare different models to find the best one for your specific dataset
                                and problem.
                              </p>
                            </div>
                          </div>
                          <div className="flex">
                            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-full bg-pink-100 dark:bg-pink-900/50 text-pink-600 dark:text-pink-400 z-10">
                              <Wand2 className="h-6 w-6" />
                            </div>
                            <div className="ml-6">
                              <h4 className="text-lg font-medium">5. AutoML (Optional)</h4>
                              <p className="text-gray-600 dark:text-gray-400 mt-1">
                                Let ModelMate automatically find the best model for your data using advanced
                                optimization techniques. AutoML tests multiple models and hyperparameter
                                combinations to identify the optimal solution.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Workflow Dependencies</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        Each step in the workflow depends on the completion of previous steps. The interface
                        guides you through this process by enabling tabs sequentially as you complete each step.
                      </p>
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                        <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Dependencies</h4>
                        <ul className="space-y-1 text-blue-700 dark:text-blue-300">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              <strong>Preprocess Tab:</strong> Requires dataset selection
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              <strong>Train Tab:</strong> Requires completed preprocessing
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              <strong>Evaluate Tab:</strong> Requires trained model
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-1 mt-0.5" />
                            <span>
                              <strong>AutoML Tab:</strong> Requires completed preprocessing
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-medium mb-3">Saving and Loading Pipelines</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        After training a model, you can save your entire pipeline (dataset, preprocessing steps,
                        and trained model) for future use. Saved pipelines appear in the Pipeline History sidebar.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Saving a Pipeline</h4>
                          <ol className="space-y-1 text-sm text-gray-600 dark:text-gray-400 list-decimal pl-4">
                            <li>Complete the model training process</li>
                            <li>When prompted, enter a name for your pipeline</li>
                            <li>Click "Save Pipeline"</li>
                          </ol>
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Loading a Pipeline</h4>
                          <ol className="space-y-1 text-sm text-gray-600 dark:text-gray-400 list-decimal pl-4">
                            <li>Locate the pipeline in the Pipeline History sidebar</li>
                            <li>Click on the pipeline name</li>
                            <li>The pipeline will be loaded with all its components</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Best Practices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium mb-2">Dataset Selection</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Choose datasets that closely match your problem domain and use case
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Review the dataset alerts to understand potential issues before proceeding
                            </span>
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">Preprocessing</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Always preprocess your data before training models to ensure better performance
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Review the feature importance visualization to understand which features matter most
                            </span>
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">Model Selection</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Choose models appropriate for your dataset type (classification, regression, etc.)
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Start with simpler models before trying more complex ones
                            </span>
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">Evaluation</h3>
                        <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Look beyond accuracy to metrics like precision, recall, and F1 score
                            </span>
                          </li>
                          <li className="flex items-start">
                            <ChevronRight className="h-4 w-4 mr-2 text-green-500 mt-0.5" />
                            <span>
                              Use the model comparison feature to find the best model for your specific needs
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeSection === "features" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Brain className="mr-2 h-5 w-5" /> Features
                    </CardTitle>
                    <CardDescription>Detailed explanation of ModelMate's key features</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="dataset-features" className="space-y-4">
                      <TabsList className="grid grid-cols-5">
                        <TabsTrigger value="dataset-features">Dataset</TabsTrigger>
                        <TabsTrigger value="preprocess-features">Preprocess</TabsTrigger>
                        <TabsTrigger value="train-features">Train</TabsTrigger>
                        <TabsTrigger value="evaluate-features">Evaluate</TabsTrigger>
                        <TabsTrigger value="automl-features">AutoML</TabsTrigger>
                        <TabsTrigger value="explainability-features">Explainability</TabsTrigger>
                      </TabsList>

                      <TabsContent value="dataset-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">Dataset Selection Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Categorized Datasets</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Datasets are organized by industry categories (Finance, Retail, Gaming,
                                Healthcare) to help you quickly find relevant data for your use case.
                              </p>
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">Finance</div>
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">Retail</div>
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">Gaming</div>
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">Healthcare</div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Dataset Search</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Search functionality allows you to find datasets by name or description,
                                making it easy to locate specific datasets.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md flex items-center">
                                <Search className="h-4 w-4 text-gray-400 mr-2" />
                                <span className="text-sm text-gray-500">Search datasets...</span>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Dataset Preview</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                View a sample of the dataset before selecting it to ensure it meets your
                                needs. The preview shows the first few rows of data.
                              </p>
                              <div className="overflow-x-auto">
                                <table className="min-w-full bg-white dark:bg-gray-700 text-sm">
                                  <thead>
                                    <tr className="bg-gray-200 dark:bg-gray-600">
                                      <th className="p-2">Feature 1</th>
                                      <th className="p-2">Feature 2</th>
                                      <th className="p-2">Target</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td className="p-2">5.1</td>
                                      <td className="p-2">3.5</td>
                                      <td className="p-2">Class 1</td>
                                    </tr>
                                    <tr>
                                      <td className="p-2">4.9</td>
                                      <td className="p-2">3.0</td>
                                      <td className="p-2">Class 1</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Dataset Alerts</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Automatic alerts highlight potential issues with the dataset, such as
                                missing values or class imbalance.
                              </p>
                              <div className="space-y-2">
                                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded-md flex items-center text-yellow-800 dark:text-yellow-300">
                                  <AlertTriangle className="h-4 w-4 mr-2" />
                                  <span className="text-sm">Dataset is slightly imbalanced</span>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-md flex items-center text-blue-800 dark:text-blue-300">
                                  <HelpCircle className="h-4 w-4 mr-2" />
                                  <span className="text-sm">2% of records have missing values</span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Dataset Visualization</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Basic visualizations of the dataset help you understand its
                                characteristics before proceeding to preprocessing.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="h-32 flex items-end justify-around">
                                  <div className="w-8 bg-blue-500 h-20 rounded-t"></div>
                                  <div className="w-8 bg-blue-500 h-24 rounded-t"></div>
                                  <div className="w-8 bg-blue-500 h-16 rounded-t"></div>
                                  <div className="w-8 bg-blue-500 h-28 rounded-t"></div>
                                </div>
                                <div className="flex justify-around text-xs text-gray-500 mt-1">
                                  <div>Feature 1</div>
                                  <div>Feature 2</div>
                                  <div>Feature 3</div>
                                  <div>Feature 4</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="preprocess-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">Preprocessing Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Automated Preprocessing</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                One-click preprocessing automatically handles common data preparation tasks
                                without requiring manual configuration.
                              </p>
                              <Button className="w-full">Preprocess Data</Button>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Feature Distribution Visualization</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Scatter plot visualization shows the distribution of preprocessed data,
                                helping you understand how features relate to each other.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="h-32 relative">
                                  {Array.from({ length: 20 }).map((_, i) => (
                                    <div
                                      key={i}
                                      className="absolute w-2 h-2 rounded-full bg-red-500"
                                      style={{
                                        left: `${Math.random() * 90 + 5}%`,
                                        top: `${Math.random() * 90 + 5}%`,
                                      }}
                                    ></div>
                                  ))}
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                  <div>Principal Component 1</div>
                                  <div>Principal Component 2</div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Feature Importance</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Bar chart visualization shows the relative importance of each feature,
                                helping you understand which variables have the most predictive power.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 1</div>
                                    <div className="h-4 bg-teal-500 rounded" style={{ width: "70%" }}></div>
                                    <div className="ml-2 text-xs">0.35</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 2</div>
                                    <div className="h-4 bg-teal-500 rounded" style={{ width: "50%" }}></div>
                                    <div className="ml-2 text-xs">0.25</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 3</div>
                                    <div className="h-4 bg-teal-500 rounded" style={{ width: "36%" }}></div>
                                    <div className="ml-2 text-xs">0.18</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Preprocessing Explanations</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Detailed explanations of the preprocessing steps help you understand what
                                transformations were applied to your data.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md text-sm">
                                <p>The following preprocessing steps were applied:</p>
                                <ul className="list-disc pl-5 mt-1 space-y-1">
                                  <li>Missing values imputed with median</li>
                                  <li>Numerical features standardized</li>
                                  <li>Categorical features one-hot encoded</li>
                                  <li>Data split into 80% training, 20% testing</li>
                                </ul>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Code Snippets</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Python code snippets show the equivalent code for the preprocessing steps,
                                helping you learn how to implement these techniques in your own projects.
                              </p>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono relative">
                                <pre>{`from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

# Define preprocessing steps
numeric_features = ['feature1', 'feature2', 'feature3']
numeric_transformer = Pipeline(steps=[
    ('imputer', SimpleImputer(strategy='median')),
    ('scaler', StandardScaler())
])

# Combine preprocessing steps
preprocessor = ColumnTransformer(
    transformers=[
        ('num', numeric_transformer, numeric_features)
    ]
)

# Fit and transform the data
X_processed = preprocessor.fit_transform(X)`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("preprocess-code", "code-snippet")}
                                >
                                  {copied === "preprocess-code" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="train-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">Model Training Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Selection</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Choose from a variety of machine learning models, each with detailed
                                descriptions and visualizations to help you understand how they work.
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="bg-white dark:bg-gray-700 p-3 rounded-md border border-blue-200 dark:border-blue-800">
                                  <div className="flex items-center">
                                    <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/50 mr-2">
                                      <GitMerge className="h-4 w-4 text-blue-500" />
                                    </div>
                                    <div className="text-sm font-medium">Decision Tree</div>
                                  </div>
                                </div>
                                <div className="bg-white dark:bg-gray-700 p-3 rounded-md border border-gray-200 dark:border-gray-600">
                                  <div className="flex items-center">
                                    <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/50 mr-2">
                                      <GitBranch className="h-4 w-4 text-purple-500" />
                                    </div>
                                    <div className="text-sm font-medium">Random Forest</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Compatibility</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                ModelMate automatically filters models based on your dataset type, showing
                                only those that are compatible with your specific problem.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md text-sm">
                                <div className="flex items-center text-green-600 dark:text-green-400">
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  <span>Random Forest is a good choice for classification tasks!</span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Training Visualization</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Real-time visualization of the training process shows how your model's
                                performance improves over time.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="h-32 relative">
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-full h-px bg-gray-300 dark:bg-gray-600"></div>
                                  </div>
                                  <div className="relative h-full flex items-end">
                                    <div className="flex-1 flex items-end">
                                      <div className="w-full h-full flex items-end">
                                        <div
                                          className="w-8 bg-blue-500 rounded-t mx-auto"
                                          style={{ height: "60%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-blue-500 rounded-t mx-auto"
                                          style={{ height: "70%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-blue-500 rounded-t mx-auto"
                                          style={{ height: "80%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-blue-500 rounded-t mx-auto"
                                          style={{ height: "85%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-blue-500 rounded-t mx-auto"
                                          style={{ height: "90%" }}
                                        ></div>
                                      </div>
                                    </div>
                                    <div className="flex-1 flex items-end">
                                      <div className="w-full h-full flex items-end">
                                        <div
                                          className="w-8 bg-red-500 rounded-t mx-auto"
                                          style={{ height: "55%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-red-500 rounded-t mx-auto"
                                          style={{ height: "65%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-red-500 rounded-t mx-auto"
                                          style={{ height: "75%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-red-500 rounded-t mx-auto"
                                          style={{ height: "80%" }}
                                        ></div>
                                        <div
                                          className="w-8 bg-red-500 rounded-t mx-auto"
                                          style={{ height: "85%" }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                  <div>Training Loss</div>
                                  <div>Validation Loss</div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Information</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Detailed information about each model helps you understand its strengths,
                                weaknesses, and appropriate use cases.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md text-sm">
                                <h5 className="font-medium mb-1">Random Forest</h5>
                                <p className="text-gray-600 dark:text-gray-400 mb-2">
                                  An ensemble of decision trees that improves accuracy and prevents
                                  overfitting.
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <div className="font-medium text-xs text-gray-500">Strengths</div>
                                    <ul className="list-disc pl-4 text-xs space-y-1 mt-1">
                                      <li>Higher accuracy than single trees</li>
                                      <li>Less prone to overfitting</li>
                                      <li>Handles high-dimensional data well</li>
                                    </ul>
                                  </div>
                                  <div>
                                    <div className="font-medium text-xs text-gray-500">Weaknesses</div>
                                    <ul className="list-disc pl-4 text-xs space-y-1 mt-1">
                                      <li>Less interpretable than single trees</li>
                                      <li>Computationally more intensive</li>
                                      <li>Can be slow for real-time predictions</li>
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Code Snippets</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Python code snippets show how to implement the selected model in your own
                                projects, helping you learn machine learning programming.
                              </p>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono relative">
                                <pre>{`from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

# Initialize the model
model = RandomForestClassifier(n_estimators=100, random_state=42)

# Train the model
model.fit(X_train, y_train)

# Make predictions
y_pred = model.predict(X_test)

# Evaluate the model
accuracy = accuracy_score(y_test, y_pred)
print(f"Accuracy: {accuracy:.2f}")
print(classification_report(y_test, y_pred))`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("train-code", "code-snippet")}
                                >
                                  {copied === "train-code" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="evaluate-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">Model Evaluation Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Performance Metrics</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Comprehensive metrics help you understand your model's performance from
                                multiple perspectives.
                              </p>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                  <div className="text-center">
                                    <div className="text-xs text-gray-500">Accuracy</div>
                                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                      0.92
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                  <div className="text-center">
                                    <div className="text-xs text-gray-500">F1 Score</div>
                                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                      0.91
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Confusion Matrix</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Visual representation of prediction errors helps you understand where your
                                model is making mistakes.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="grid grid-cols-2 gap-1">
                                  <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-md text-center">
                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                      True Negative
                                    </div>
                                    <div className="text-lg font-bold">19</div>
                                  </div>
                                  <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-md text-center">
                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                      False Positive
                                    </div>
                                    <div className="text-lg font-bold">3</div>
                                  </div>
                                  <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-md text-center">
                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                      False Negative
                                    </div>
                                    <div className="text-lg font-bold">2</div>
                                  </div>
                                  <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-md text-center">
                                    <div className="text-xs text-gray-600 dark:text-gray-400">
                                      True Positive
                                    </div>
                                    <div className="text-lg font-bold">26</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">ROC Curve</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                ROC curve visualization helps you understand the trade-off between true
                                positive rate and false positive rate at different thresholds.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="h-32 relative">
                                  <div className="absolute inset-0">
                                    <div className="w-full h-full border-b border-l border-gray-300 dark:border-gray-600"></div>
                                    <div className="absolute bottom-0 left-0 w-full h-full">
                                      <div className="absolute bottom-0 left-0 w-full h-full">
                                        <div className="absolute bottom-0 left-0 right-0 top-0 border-t border-r border-gray-300 dark:border-gray-600 opacity-50"></div>
                                        <div
                                          className="absolute bottom-0 left-0 bg-blue-500/20 dark:bg-blue-500/30 border border-blue-500"
                                          style={{
                                            width: "100%",
                                            height: "100%",
                                            clipPath:
                                              "polygon(0 100%, 10% 80%, 20% 60%, 30% 45%, 40% 35%, 50% 25%, 60% 20%, 70% 15%, 80% 10%, 90% 5%, 100% 0%, 100% 100%)",
                                          }}
                                        ></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                  <div>False Positive Rate</div>
                                  <div>AUC: 0.92</div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Feature Importance</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Visualization of feature importance helps you understand which variables
                                have the most influence on your model's predictions.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 1</div>
                                    <div className="h-4 bg-red-500 rounded" style={{ width: "70%" }}></div>
                                    <div className="ml-2 text-xs">0.35</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 2</div>
                                    <div className="h-4 bg-blue-500 rounded" style={{ width: "50%" }}></div>
                                    <div className="ml-2 text-xs">0.25</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Feature 3</div>
                                    <div className="h-4 bg-yellow-500 rounded" style={{ width: "36%" }}></div>
                                    <div className="ml-2 text-xs">0.18</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Comparison</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Compare multiple models side-by-side to identify the best one for your
                                specific use case.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <table className="min-w-full text-xs">
                                  <thead>
                                    <tr className="bg-gray-100 dark:bg-gray-800">
                                      <th className="p-1 text-left">Model</th>
                                      <th className="p-1 text-right">Accuracy</th>
                                      <th className="p-1 text-right">F1 Score</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="bg-blue-50 dark:bg-blue-900/20">
                                      <td className="p-1">Random Forest</td>
                                      <td className="p-1 text-right">0.92</td>
                                      <td className="p-1 text-right">0.91</td>
                                    </tr>
                                    <tr>
                                      <td className="p-1">Decision Tree</td>
                                      <td className="p-1 text-right">0.88</td>
                                      <td className="p-1 text-right">0.86</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="automl-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">AutoML Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Automated Model Selection</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                AutoML automatically tests multiple models and hyperparameter combinations
                                to find the best performing model for your specific dataset.
                              </p>
                              <Button className="w-full">Run AutoML</Button>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Progress Tracking</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Real-time progress tracking shows you the status of the AutoML process as
                                it tests different models.
                              </p>
                              <div className="space-y-2">
                                <Progress value={65} />
                                <div className="text-xs text-center text-gray-500">65% complete</div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Ranking</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                AutoML ranks models based on their performance, showing you which models
                                work best for your specific data.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <table className="min-w-full text-xs">
                                  <thead>
                                    <tr className="bg-gray-100 dark:bg-gray-800">
                                      <th className="p-1 text-left">Rank</th>
                                      <th className="p-1 text-left">Model</th>
                                      <th className="p-1 text-right">Accuracy</th>
                                      <th className="p-1 text-right">F1 Score</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="bg-blue-50 dark:bg-blue-900/20">
                                      <td className="p-1">1</td>
                                      <td className="p-1">Gradient Boosting</td>
                                      <td className="p-1 text-right">0.94</td>
                                      <td className="p-1 text-right">0.93</td>
                                    </tr>
                                    <tr>
                                      <td className="p-1">2</td>
                                      <td className="p-1">Random Forest</td>
                                      <td className="p-1 text-right">0.92</td>
                                      <td className="p-1 text-right">0.91</td>
                                    </tr>
                                    <tr>
                                      <td className="p-1">3</td>
                                      <td className="p-1">XGBoost</td>
                                      <td className="p-1 text-right">0.91</td>
                                      <td className="p-1 text-right">0.90</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Performance Visualization</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Visual comparison of model performance helps you understand the relative
                                strengths of different models.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="h-32 flex items-end justify-around">
                                  <div className="flex flex-col items-center">
                                    <div className="w-12 bg-blue-500 rounded-t" style={{ height: "94%" }}></div>
                                    <div className="text-xs mt-1">GB</div>
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <div className="w-12 bg-blue-500 rounded-t" style={{ height: "92%" }}></div>
                                    <div className="text-xs mt-1">RF</div>
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <div className="w-12 bg-blue-500 rounded-t" style={{ height: "91%" }}></div>
                                    <div className="text-xs mt-1">XGB</div>
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <div className="w-12 bg-blue-500 rounded-t" style={{ height: "89%" }}></div>
                                    <div className="text-xs mt-1">NN</div>
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <div className="w-12 bg-blue-500 rounded-t" style={{ height: "85%" }}></div>
                                    <div className="text-xs mt-1">LR</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">One-Click Model Selection</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Easily select the best model identified by AutoML with a single click,
                                automatically applying it to your pipeline.
                              </p>
                              <Button className="w-full flex items-center justify-center">
                                Use Best Model <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">AutoML Insights</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Detailed insights explain why certain models perform better on your
                                specific dataset, helping you understand the results.
                              </p>
                              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
                                <h5 className="font-medium text-blue-700 dark:text-blue-300 mb-1 flex items-center">
                                  <Lightbulb className="h-4 w-4 mr-2" /> Insights
                                </h5>
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                  Gradient Boosting performed best with an accuracy of 0.94 and an F1
                                  score of 0.93. This model outperformed Random Forest by 2.2% in
                                  accuracy, suggesting it's significantly better at handling your specific
                                  dataset.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="explainability-features" className="space-y-4">
                        <div>
                          <h3 className="text-xl font-medium mb-3">Explainability Features</h3>
                          <div className="space-y-4">
                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Learn XAI Game</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                An interactive game that helps users understand the basics of Explainable AI (XAI) through practical examples and challenges.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Level 1</div>
                                    <div className="h-4 bg-blue-500 rounded" style={{ width: "100%" }}></div>
                                    <div className="ml-2 text-xs">Basic Concepts</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Level 2</div>
                                    <div className="h-4 bg-blue-500 rounded" style={{ width: "80%" }}></div>
                                    <div className="ml-2 text-xs">Feature Importance</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Level 3</div>
                                    <div className="h-4 bg-blue-500 rounded" style={{ width: "60%" }}></div>
                                    <div className="ml-2 text-xs">Advanced XAI</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">NLP Explanations</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Specialized explanations for natural language processing models, showing how the model makes decisions based on text input.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Word Importance</div>
                                    <div className="h-4 bg-green-500 rounded" style={{ width: "90%" }}></div>
                                    <div className="ml-2 text-xs">High</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Sentence Impact</div>
                                    <div className="h-4 bg-green-500 rounded" style={{ width: "70%" }}></div>
                                    <div className="ml-2 text-xs">Medium</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Model Interpretability</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Tools and visualizations that help users understand how their models make predictions.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">SHAP Values</div>
                                    <div className="h-4 bg-purple-500 rounded" style={{ width: "85%" }}></div>
                                    <div className="ml-2 text-xs">Feature Impact</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">LIME</div>
                                    <div className="h-4 bg-purple-500 rounded" style={{ width: "75%" }}></div>
                                    <div className="ml-2 text-xs">Local Explanations</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
                              <h4 className="font-medium mb-2">Interactive Tutorials</h4>
                              <p className="text-gray-600 dark:text-gray-400 mb-2">
                                Step-by-step guides that walk users through different aspects of model explainability.
                              </p>
                              <div className="bg-white dark:bg-gray-700 p-2 rounded-md">
                                <div className="space-y-2">
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Tutorial 1</div>
                                    <div className="h-4 bg-yellow-500 rounded" style={{ width: "100%" }}></div>
                                    <div className="ml-2 text-xs">Complete</div>
                                  </div>
                                  <div className="flex items-center">
                                    <div className="w-24 text-xs">Tutorial 2</div>
                                    <div className="h-4 bg-yellow-500 rounded" style={{ width: "60%" }}></div>
                                    <div className="ml-2 text-xs">In Progress</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeSection === "api-reference" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Code className="mr-2 h-5 w-5" /> API Reference
                    </CardTitle>
                    <CardDescription>
                      Complete reference for the ModelMate backend API endpoints
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="datasets">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-blue-500">GET</Badge>
                            <span>/api/datasets</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Returns all available datasets grouped by category.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Parameters</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">None</p>
                            </div>
                            <div>
                              <h4 className="font-medium">Response</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "Finance": [
    {
      "name": "Stock Market Data",
      "description": "Historical stock prices and trading volumes",
      "type": "time series",
      "file_path": "datasets/finance/stock_market.csv"
    },
    {
      "name": "Credit Card Fraud",
      "description": "Transactions data for fraud detection",
      "type": "classification",
      "file_path": "datasets/finance/credit_card_fraud.csv"
    }
  ],
  "Retail": [
    // ...
  ]
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("datasets-response", "response-code")}
                                >
                                  {copied === "datasets-response" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="dataset-detail">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-blue-500">GET</Badge>
                            <span>/api/datasets/&lt;dataset_name&gt;</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Returns details and preview of a specific dataset.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Parameters</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                <code>dataset_name</code> - The name of the dataset to retrieve
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Response</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "info": {
    "name": "Credit Card Fraud",
    "description": "Transactions data for fraud detection",
    "type": "classification",
    "file_path": "datasets/finance/credit_card_fraud.csv"
  },
  "stats": {
    "shape": [1000, 10],
    "columns": ["feature1", "feature2", "feature3", "feature4", "target"],
    "dtypes": {"feature1": "float64", "feature2": "float64", "target": "int64"},
    "missing_values": {"feature1": 0, "feature2": 20, "feature3": 0},
    "numeric_columns": ["feature1", "feature2", "feature3", "feature4"],
    "categorical_columns": []
  },
  "preview": [
    {"feature1": 5.1, "feature2": 3.5, "feature3": 1.4, "feature4": 0.2, "target": 0},
    {"feature1": 4.9, "feature2": 3.0, "feature3": 1.4, "feature4": 0.2, "target": 0}
  ],
  "alerts": [
    {"type": "warning", "message": "Dataset is slightly imbalanced"},
    {"type": "info", "message": "2% of records have missing values"}
  ]
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("dataset-detail-response", "response-code")}
                                >
                                  {copied === "dataset-detail-response" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="preprocess">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-green-500">POST</Badge>
                            <span>/api/preprocess</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Preprocesses a dataset with specified options.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Request Body</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "dataset_name": "Credit Card Fraud",
  "preprocessing_steps": {
    "target_column": "target",
    "numeric_impute_strategy": "median",
    "categorical_impute_strategy": "most_frequent",
    "test_size": 0.2
  }
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("preprocess-request", "request-code")}
                                >
                                  {copied === "preprocess-request" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">Response</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "session_id": "unique_session_id",
  "message": "Dataset preprocessed successfully",
  "visualization_data": [[0.1, 0.2], [0.3, 0.4], ...],
  "dataset_type": "classification",
  "feature_count": 10,
  "sample_count": 1000,
  "feature_importance": {
    "features": ["feature1", "feature2", "feature3", "feature4", "feature5"],
    "importance": [0.35, 0.25, 0.18, 0.12, 0.1]
  }
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("preprocess-response", "response-code")}
                                >
                                  {copied === "preprocess-response" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="train">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-green-500">POST</Badge>
                            <span>/api/train</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Trains a machine learning model with specified parameters.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Request Body</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "session_id": "unique_session_id",
  "model_name": "Random Forest"
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("train-request", "request-code")}
                                >
                                  {copied === "train-request" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">Response</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "pipeline_id": "unique_pipeline_id",
  "message": "Random Forest trained successfully",
  "evaluation": {
    "metrics": {
      "accuracy": 0.92,
      "precision": 0.89,
      "recall": 0.9,
      "f1_score": 0.91
    },
    "confusion_matrix": [[19, 3], [2, 26]]
  },
  "training_visualization": {
    "labels": ["Epoch 1", "Epoch 2", "Epoch 3", "Epoch 4", "Epoch 5"],
    "training_loss": [0.5, 0.4, 0.3, 0.2, 0.1],
    "validation_loss": [0.55, 0.45, 0.35, 0.25, 0.15]
  }
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("train-response", "response-code")}
                                >
                                  {copied === "train-response" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="automl">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-green-500">POST</Badge>
                            <span>/api/automl</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Runs AutoML on a preprocessed dataset to find the best model.
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium">Request Body</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "session_id": "unique_session_id"
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("automl-request", "request-code")}
                                >
                                  {copied === "automl-request" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">Response</h4>
                              <div className="bg-gray-900 p-2 rounded-md text-green-400 text-xs font-mono mt-2 relative">
                                <pre>{`{
  "pipeline_id": "unique_pipeline_id",
  "message": "AutoML completed successfully",
  "best_model": "Gradient Boosting",
  "evaluation": {
    "metrics": {
      "accuracy": 0.94,
      "precision": 0.92,
      "recall": 0.93,
      "f1_score": 0.93
    }
  },
  "all_models": [
    { "rank": 1, "model": "Gradient Boosting", "accuracy": 0.94, "f1": 0.93, "auc": 0.96 },
    { "rank": 2, "model": "Random Forest", "accuracy": 0.92, "f1": 0.91, "auc": 0.94 },
    { "rank": 3, "model": "XGBoost", "accuracy": 0.91, "f1": 0.9, "auc": 0.93 },
    { "rank": 4, "model": "Neural Network", "accuracy": 0.89, "f1": 0.88, "auc": 0.91 },
    { "rank": 5, "model": "Logistic Regression", "accuracy": 0.85, "f1": 0.84, "auc": 0.87 }
  ]
}`}</pre>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="absolute top-2 right-2 h-6 w-6 bg-gray-800 hover:bg-gray-700"
                                  onClick={() => handleCopy("automl-response", "response-code")}
                                >
                                  {copied === "automl-response" ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="pipelines">
                        <AccordionTrigger>
                          <div className="flex items-center">
                            <Badge className="mr-2 bg-blue-500">GET</Badge>
                            <span>/api/pipelines</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium">Description</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Returns all saved pipelines.
                              </p>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
