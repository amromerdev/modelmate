"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, LightbulbIcon } from "lucide-react"

export interface BeginnerGuidanceProps {
  title: string
  description: string
  keyPoints: string[]
  examples: string[]
}

export function BeginnerGuidance({ title, description, keyPoints, examples }: BeginnerGuidanceProps) {
  return (
    <Card className="mb-4 bg-blue-50 dark:bg-blue-900/20">
      <CardHeader>
        <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
          <LightbulbIcon className="mr-2" /> {title}
        </CardTitle>
        <CardDescription className="text-blue-600 dark:text-blue-400">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Key Points:</h4>
            <ul className="space-y-2">
              {keyPoints.map((point, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle2 className="h-5 w-5 mr-2 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span className="text-blue-700 dark:text-blue-300">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Examples:</h4>
            <ul className="list-disc list-inside space-y-1 text-blue-600 dark:text-blue-400">
              {examples.map((example, index) => (
                <li key={index}>{example}</li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
