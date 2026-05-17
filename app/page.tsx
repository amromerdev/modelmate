"use client"

import React, { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Brain,
  Database,
  GitBranch,
  BarChart2,
  Wand2,
  ChevronRight,
  Users,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Zap,
  LineChart,
} from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"

export default function LandingPage() {
  const router = useRouter()
  const isMobile = useMobile()
  const [activeFeature, setActiveFeature] = useState(0)
  const { scrollY } = useScroll()
  
  // Scroll-driven animations
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0])
  const heroScale = useTransform(scrollY, [0, 300], [1, 0.8])

  // Auto-rotate through features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const features = [
    {
      title: "Dataset Selection",
      description: "Choose from a variety of pre-curated datasets organized by industry and use case.",
      icon: <Database className="h-10 w-10 text-blue-500" />,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Preprocessing",
      description: "Clean and prepare your data with just a few clicks - no coding required.",
      icon: <GitBranch className="h-10 w-10 text-purple-500" />,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "Model Training",
      description: "Train powerful machine learning models with intuitive controls and real-time feedback.",
      icon: <Brain className="h-10 w-10 text-indigo-500" />,
      color: "from-indigo-500 to-indigo-600",
    },
    {
      title: "Evaluation",
      description: "Visualize and understand your model's performance through interactive charts and metrics.",
      icon: <BarChart2 className="h-10 w-10 text-green-500" />,
      color: "from-green-500 to-green-600",
    },
    {
      title: "AutoML",
      description: "Let ModelMate automatically find the best model for your data using advanced optimization.",
      icon: <Wand2 className="h-10 w-10 text-pink-500" />,
      color: "from-pink-500 to-pink-600",
    },
  ]

  const steps = [
    {
      title: "Select a Dataset",
      description: "Browse through our curated collection of datasets organized by industry and use case.",
      icon: <Database className="h-6 w-6" />,
    },
    {
      title: "Preprocess Your Data",
      description: "Clean and prepare your data with automated tools - no coding required.",
      icon: <GitBranch className="h-6 w-6" />,
    },
    {
      title: "Train Your Model",
      description: "Choose a model type and train it on your data with just a few clicks.",
      icon: <Brain className="h-6 w-6" />,
    },
    {
      title: "Evaluate Performance",
      description: "Visualize results and understand your model's strengths and weaknesses.",
      icon: <BarChart2 className="h-6 w-6" />,
    },
  ]

  const testimonials = [
    {
      quote: "ModelMate helped me understand machine learning concepts that seemed impossible before.",
      author: "Sarah J., Data Science Student",
    },
    {
      quote: "I was able to build and deploy my first ML model in under an hour without writing a single line of code.",
      author: "Michael T., Business Analyst",
    },
    {
      quote: "The visual approach to machine learning makes it accessible to everyone on our team.",
      author: "Elena R., Product Manager",
    },
  ]

  const handleGetStarted = () => {
    router.push("/dashboard")
  }

  // Fixed particle positions to avoid hydration mismatch
  const particles = useMemo(() => [
    { id: 0, x: 12, y: 25, duration: 20 },
    { id: 1, x: 35, y: 60, duration: 25 },
    { id: 2, x: 68, y: 80, duration: 22 },
    { id: 3, x: 85, y: 40, duration: 18 },
    { id: 4, x: 50, y: 15, duration: 28 },
    { id: 5, x: 20, y: 75, duration: 24 },
    { id: 6, x: 75, y: 30, duration: 19 },
    { id: 7, x: 45, y: 90, duration: 26 }
  ], []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-violet-50 to-indigo-50 dark:from-gray-900 dark:via-indigo-950 dark:to-violet-950 relative overflow-hidden">
      {/* Optimized background elements - reduced number and complexity */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400 dark:bg-blue-700 rounded-full mix-blend-multiply dark:mix-blend-soft-light blur-3xl opacity-20 animate-blob will-change-transform"></div>
        <div className="absolute top-96 -right-24 w-96 h-96 bg-purple-400 dark:bg-purple-700 rounded-full mix-blend-multiply dark:mix-blend-soft-light blur-3xl opacity-20 animate-blob animation-delay-2000 will-change-transform"></div>
        
        {/* Grid pattern - simplified */}
        <div className="absolute inset-0 bg-grid-pattern bg-[length:100px_100px] opacity-[0.01] dark:opacity-[0.02]"></div>
        
        {/* Client-only particle rendering to prevent hydration issues */}
        {typeof window !== 'undefined' && (
          <div className="absolute inset-0">
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute w-2 h-2 bg-white rounded-full"
                initial={{ x: `${particle.x}%`, y: `${particle.y}%` }}
                animate={{ 
                  x: [`${particle.x}%`, `${(particle.x + 20) % 100}%`, `${particle.x}%`],
                  y: [`${particle.y}%`, `${(particle.y + 20) % 100}%`, `${particle.y}%`]
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: particle.duration,
                  ease: "linear" 
                }}
                style={{ 
                  opacity: 0.2,
                  willChange: "transform" 
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Navbar - simplified backdrop blur */}
      <header className="bg-white/70 backdrop-blur-sm dark:bg-gray-900/70 sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <motion.div
                whileHover={{ rotate: 20, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </motion.div>
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ModelMate
              </span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <motion.a
                href="#features"
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Features
              </motion.a>
              <motion.a
                href="#how-it-works"
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                How It Works
              </motion.a>
              <motion.a
                href="#testimonials"
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                Testimonials
              </motion.a>
            </nav>
            <div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={handleGetStarted}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20 dark:shadow-blue-700/20"
                >
                  Get Started
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - optimized animations */}
      <motion.section 
        className="pt-20 pb-16 md:pt-28 md:pb-24 relative"
        style={{ opacity: heroOpacity, scale: heroScale }}
        layoutId="hero-section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 md:pr-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                  <motion.span
                    className="inline-block"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    Machine Learning{" "}
                  </motion.span>
                  <motion.span
                    className="inline-block bg-gradient-to-r from-blue-600 via-purple-600 to-violet-600 bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    Without the Code
                  </motion.span>
                </h1>
                <motion.p
                  className="mt-6 text-xl text-gray-600 dark:text-gray-300"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  ModelMate makes machine learning accessible to everyone. Build, train, and evaluate ML models through an
                  intuitive visual interface - no coding experience required.
                </motion.p>
                <motion.div
                  className="mt-10 flex flex-col sm:flex-row gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Button
                      onClick={handleGetStarted}
                      size="lg"
                      className="bg-gradient-to-r from-blue-600 via-purple-600 to-violet-600 hover:from-blue-700 hover:via-purple-700 hover:to-violet-700 text-white shadow-lg shadow-blue-600/20 dark:shadow-blue-700/20"
                    >
                      Get Started <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
            <div className="md:w-1/2 mt-12 md:mt-0">
              <motion.div
                className="relative rounded-xl overflow-hidden shadow-2xl"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                style={{ willChange: "transform" }}
              >
                <div className="relative overflow-hidden rounded-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-violet-600/10 mix-blend-multiply"></div>
                  <img
                    src="/images/landing/hero-dashboard.png"
                    alt="ModelMate Dashboard Preview"
                    className="w-full h-auto"
                  />
                  
                  {/* Floating elements */}
                  <motion.div 
                    className="absolute top-8 left-8 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg flex items-center opacity-90"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                  >
                    <LineChart className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-medium">Accuracy: 94.8%</span>
                  </motion.div>
                  
                  <motion.div 
                    className="absolute bottom-8 right-8 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg flex items-center opacity-90"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                  >
                    <Sparkles className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm font-medium">Features: 24</span>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Features Section - optimized animations */}
      <section id="features" className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-white/80 dark:via-gray-900/80 dark:to-gray-900/80 backdrop-blur-[2px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              className="inline-block p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </motion.div>
            <motion.h2
              className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-violet-600 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              Powerful Features, Simple Interface
            </motion.h2>
            <motion.p
              className="mt-4 text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              Everything you need to build machine learning models without writing a single line of code.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.1, 0.3) }}
                whileHover={{ 
                  y: -5,
                  transition: { duration: 0.2 } 
                }}
                style={{ willChange: "transform" }}
              >
                <Card
                  className="h-full border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-[2px] shadow-lg overflow-hidden relative"
                >
                  <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feature.color}`}></div>
                  <CardHeader>
                    <div 
                      className={`p-3 rounded-full bg-gradient-to-r ${feature.color} w-fit relative`}
                    >
                      {feature.icon}
                      <span className="absolute -right-1 -top-1 w-3 h-3 bg-white dark:bg-gray-900 rounded-full border-2 border-blue-500 dark:border-blue-400"></span>
                    </div>
                    <CardTitle className="mt-4 text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="mt-20">
            <div className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-950/30 dark:to-violet-950/30 rounded-2xl p-8 md:p-12 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-grid-pattern bg-[length:60px_60px] opacity-[0.02] dark:opacity-[0.03]"></div>
              
              <div className="flex flex-col md:flex-row items-center relative z-10">
                <div className="md:w-1/2 md:pr-12">
                  <motion.h3 
                    className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-20%" }}
                    transition={{ duration: 0.4 }}
                  >
                    Interactive Feature Showcase
                  </motion.h3>
                  <motion.p 
                    className="mt-4 text-gray-600 dark:text-gray-300"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-20%" }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                  >
                    Explore ModelMate's key features and see how they work together to create a seamless machine
                    learning experience.
                  </motion.p>
                  <div className="mt-8 space-y-4">
                    {features.map((feature, index) => (
                      <motion.button
                        key={index}
                        className={`flex items-center w-full text-left p-4 rounded-lg transition-all ${
                          activeFeature === index
                            ? "bg-white dark:bg-gray-800 shadow-md"
                            : "hover:bg-white/50 dark:hover:bg-gray-800/50"
                        }`}
                        onClick={() => setActiveFeature(index)}
                        whileHover={{ x: 5 }}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-20%" }}
                        transition={{ duration: 0.4, delay: Math.min(0.1 + index * 0.05, 0.3) }}
                        style={{ willChange: index === activeFeature ? "transform" : "auto" }}
                      >
                        <div className={`p-2 rounded-full bg-gradient-to-r ${feature.color} mr-4`}>
                          {React.cloneElement(feature.icon, { className: "h-5 w-5 text-white" })}
                        </div>
                        <span className="font-medium">{feature.title}</span>
                        {activeFeature === index && (
                          <ChevronRight className="ml-auto h-5 w-5 text-blue-600 dark:text-blue-400" />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <div className="md:w-1/2 mt-8 md:mt-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFeature}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.4, type: "tween" }}
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700"
                      style={{ willChange: "transform, opacity" }}
                    >
                      <div className="p-1 bg-gradient-to-r from-blue-500 to-purple-500">
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-t-lg">
                          <div className="flex items-center">
                            <div className="h-3 w-3 rounded-full bg-red-500 mr-2"></div>
                            <div className="h-3 w-3 rounded-full bg-yellow-500 mr-2"></div>
                            <div className="h-3 w-3 rounded-full bg-green-500"></div>
                            <div className="ml-4 text-sm text-gray-500 dark:text-gray-400">
                              {features[activeFeature].title}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-6">
                        <img
                          src={`/images/landing/feature-${features[activeFeature].title.toLowerCase().replace(/\s+/g, '-')}.png`}
                          alt={features[activeFeature].title}
                          className="w-full h-auto rounded-lg shadow-md"
                        />
                        <p className="mt-4 text-gray-600 dark:text-gray-300">{features[activeFeature].description}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section - optimized animations */}
      <section id="how-it-works" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/70 to-blue-50/70 dark:via-blue-950/30 dark:to-blue-950/30 backdrop-blur-[2px] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              className="inline-block p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-full mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              <GitBranch className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </motion.div>
            <motion.h2
              className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              How ModelMate Works
            </motion.h2>
            <motion.p
              className="mt-4 text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              Four simple steps to build your machine learning model
            </motion.p>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-indigo-500 rounded-full"></div>

            {/* Steps - Optimized with reduced animation complexity */}
            {steps.map((step, index) => (
              <div key={index} className="mb-20 md:mb-32 relative">
                <motion.div
                  className={`flex flex-col ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} items-center`}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20%" }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.1, 0.3) }}
                >
                  <div className="md:w-1/2 flex justify-center mb-6 md:mb-0">
                    <motion.div 
                      className={`relative ${index % 2 === 0 ? "md:mr-16" : "md:ml-16"}`}
                      whileInView={{ opacity: [0, 1] }}
                      viewport={{ once: true, margin: "-20%" }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                    >
                      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
                        <div className="p-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500">
                          <div className="bg-white dark:bg-gray-800 rounded-t-lg p-2">
                            <div className="flex items-center">
                              <div className="h-2 w-2 rounded-full bg-red-500 mr-1"></div>
                              <div className="h-2 w-2 rounded-full bg-yellow-500 mr-1"></div>
                              <div className="h-2 w-2 rounded-full bg-green-500"></div>
                              <div className="ml-2 text-xs text-gray-500 dark:text-gray-400">Step {index + 1}</div>
                            </div>
                          </div>
                        </div>
                        <div className="p-6">
                          <img
                            src={`/images/landing/step-${index + 1}.png`}
                            alt={step.title}
                            className="w-full h-auto rounded-lg shadow-md"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Timeline dot - visible on md screens and up */}
                  <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center">
                    <motion.div
                      className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: "-30%" }}
                      transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
                    >
                      {index + 1}
                    </motion.div>
                  </div>

                  {/* Timeline dot - visible on small screens */}
                  <div className="md:hidden flex items-center justify-center mb-4">
                    <motion.div
                      className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 100 }}
                    >
                      {index + 1}
                    </motion.div>
                  </div>

                  <div className="md:w-1/2 text-center md:text-left">
                    <div className={index % 2 === 0 ? "md:ml-16" : "md:mr-16"}>
                      <motion.div 
                        className="flex items-center justify-center md:justify-start mb-4"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-20%" }}
                        transition={{ duration: 0.4, delay: 0.3 }}
                      >
                        <div className="p-3 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 text-white mr-4 shadow-lg shadow-blue-500/20 dark:shadow-blue-500/10">
                          {step.icon}
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{step.title}</h3>
                      </motion.div>
                      <motion.p 
                        className="text-gray-600 dark:text-gray-300 text-lg"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-20%" }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                      >
                        {step.description}
                      </motion.p>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section - optimized animations */}
      <section
        id="testimonials"
        className="py-24 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/70 via-purple-50/70 to-pink-50/70 dark:from-blue-950/30 dark:via-purple-950/30 dark:to-pink-950/30 backdrop-blur-[2px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              className="inline-block p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-full mb-4"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              <Users className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </motion.div>
            <motion.h2
              className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30%" }}
              transition={{ duration: 0.4 }}
            >
              What Our Users Say
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.1, 0.2) }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                style={{ willChange: "transform" }}
              >
                <Card className="h-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-[2px] border-0 shadow-lg overflow-hidden">
                  <CardHeader className="relative pb-0">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                    <div className="flex justify-center">
                      <div className="w-16 h-16 rounded-full border-4 border-purple-100 dark:border-purple-900/30 bg-gradient-to-br from-indigo-500 to-purple-500 dark:from-indigo-600 dark:to-purple-600 flex items-center justify-center shadow-lg transform -translate-y-2">
                        <span className="text-2xl text-white font-serif">"</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="text-center px-8 pt-6">
                    <p className="text-gray-600 dark:text-gray-300 italic leading-relaxed">{testimonial.quote}</p>
                  </CardContent>
                  <CardFooter className="flex justify-center pb-6">
                    <p className="text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">{testimonial.author}</p>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - optimized animations */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/80 dark:to-gray-900/80 pointer-events-none"></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="relative rounded-3xl shadow-2xl overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.5 }}
            style={{ willChange: "transform" }}
          >
            {/* Background with simplified animated gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-700 dark:via-purple-700 dark:to-indigo-700 overflow-hidden">
              {/* Removed complex animation here */}
            </div>

            {/* Content */}
            <div className="px-6 py-16 md:p-16 relative z-10">
              <motion.h2
                className="text-3xl md:text-4xl font-bold text-white text-center mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                Ready to Start Your Machine Learning Journey?
              </motion.h2>
              <motion.p
                className="text-xl text-blue-100 dark:text-blue-200 mb-10 max-w-3xl mx-auto text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                Join thousands of users who are building machine learning models without writing a single line of code.
              </motion.p>
              <motion.div
                className="flex flex-col sm:flex-row justify-center gap-5"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20%" }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                >
                  <Button 
                    onClick={handleGetStarted} 
                    size="lg" 
                    className="bg-white text-blue-600 dark:text-blue-600 hover:bg-blue-50 shadow-lg shadow-blue-900/20 text-base px-8"
                  >
                    Get Started Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                >
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="border-white text-white hover:bg-white/10 text-base px-8"
                    onClick={() => router.push("/documentation")}
                  >
                    Explore Documentation
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - minimal animations */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-8 md:mb-0">
              <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ModelMate
              </span>
            </div>
            <div className="flex space-x-8">
              <a 
                href="#" 
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
              >
                Privacy Policy
              </a>
              <a 
                href="#" 
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
              >
                Terms of Service
              </a>
              <a 
                href="#" 
                className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
              >
                Contact
              </a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-gray-500 dark:text-gray-400">
            <p>© {new Date().getFullYear()} ModelMate. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
