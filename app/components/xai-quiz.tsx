"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, Award } from "lucide-react"

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

interface XAIQuizProps {
  title: string
  description: string
  questions: Question[]
  onComplete?: (score: number, totalQuestions: number) => void
}

export function XAIQuiz({ title, description, questions, onComplete }: XAIQuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
  const [showExplanation, setShowExplanation] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [score, setScore] = useState(0)

  const currentQuestion = questions[currentQuestionIndex]

  const handleSelectAnswer = (answer: string) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: answer,
    })
  }

  const handleNextQuestion = () => {
    setShowExplanation(false)
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // Calculate final score
      const finalScore = Object.keys(selectedAnswers).reduce((acc, questionId) => {
        const question = questions.find((q) => q.id === questionId)
        if (question && selectedAnswers[questionId] === question.correctAnswer) {
          return acc + 1
        }
        return acc
      }, 0)
      setScore(finalScore)
      setQuizCompleted(true)
      if (onComplete) {
        onComplete(finalScore, questions.length)
      }
    }
  }

  const handleCheckAnswer = () => {
    setShowExplanation(true)
  }

  const isAnswerCorrect = (questionId: string) => {
    const question = questions.find((q) => q.id === questionId)
    return question && selectedAnswers[questionId] === question.correctAnswer
  }

  const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!quizCompleted ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <span>{Math.round(progressPercentage)}% complete</span>
              </div>
              <Progress value={progressPercentage} />
            </div>

            <div className="pt-4">
              <h3 className="text-lg font-medium mb-4">{currentQuestion.question}</h3>
              <RadioGroup
                value={selectedAnswers[currentQuestion.id] || ""}
                onValueChange={handleSelectAnswer}
                className="space-y-3"
              >
                {currentQuestion.options.map((option) => (
                  <div key={option} className="flex items-center space-x-2">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {showExplanation && (
              <div
                className={`p-4 rounded-md mt-4 ${
                  isAnswerCorrect(currentQuestion.id)
                    ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                    : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300"
                }`}
              >
                <div className="flex items-start">
                  {isAnswerCorrect(currentQuestion.id) ? (
                    <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-medium">{isAnswerCorrect(currentQuestion.id) ? "Correct!" : "Incorrect"}</p>
                    <p className="mt-1">{currentQuestion.explanation}</p>
                    {!isAnswerCorrect(currentQuestion.id) && (
                      <p className="mt-2 font-medium">The correct answer is: {currentQuestion.correctAnswer}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 space-y-4">
            <Award className="h-16 w-16 mx-auto text-yellow-500" />
            <h3 className="text-2xl font-bold">Quiz Completed!</h3>
            <p className="text-xl">
              Your score: {score} out of {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </p>
            <div
              className={`p-4 rounded-md mt-4 ${
                score / questions.length >= 0.7
                  ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                  : "bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300"
              }`}
            >
              <p>
                {score / questions.length >= 0.7
                  ? "Great job! You have a good understanding of explainable AI concepts."
                  : "Keep learning! Explainable AI concepts take time to master."}
              </p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        {!quizCompleted ? (
          <>
            {!showExplanation ? (
              <Button variant="outline" onClick={handleCheckAnswer} disabled={!selectedAnswers[currentQuestion.id]}>
                Check Answer
              </Button>
            ) : (
              <div></div>
            )}
            <Button onClick={handleNextQuestion} disabled={!showExplanation}>
              {currentQuestionIndex < questions.length - 1 ? "Next Question" : "Finish Quiz"}
            </Button>
          </>
        ) : (
          <Button className="w-full" onClick={() => window.location.reload()}>
            Retake Quiz
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
