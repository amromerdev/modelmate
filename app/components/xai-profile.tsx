"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Trophy, 
  Star, 
  Medal,
  Award,
  Brain,
  Zap,
  Calendar,
  ChevronUp,
  ChevronDown,
  Users,
  BarChart4
} from "lucide-react"
import { getUserXaiProgress } from "@/services/user-progress"
import { useAuth } from "@/app/auth/auth-context"

interface XaiProfileProps {
  userId?: string;
  compact?: boolean;
}

export function XaiProfile({ userId, compact = false }: XaiProfileProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState<{
    totalPoints: number;
    badges: string[];
    recentActivity: {
      date: string;
      source: string;
      points: number;
    }[];
  } | null>(null)
  const [expanded, setExpanded] = useState(!compact)

  // Load user XAI progress
  useEffect(() => {
    const fetchUserProgress = async () => {
      try {
        setLoading(true)
        const id = userId || user?.id
        if (!id) {
          setLoading(false)
          return
        }

        const userProgress = await getUserXaiProgress(id)
        setProgress(userProgress)
      } catch (error) {
        console.error("Error fetching XAI progress:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserProgress()
  }, [userId, user?.id])

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="h-24 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!progress) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center p-4 text-muted-foreground">
            <p>No XAI progress data available</p>
            {!user && <p className="text-sm mt-2">Please log in to track your XAI learning journey</p>}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate level and progress to next level
  const level = Math.floor(progress.totalPoints / 100) + 1
  const pointsInCurrentLevel = progress.totalPoints % 100
  const percentToNextLevel = pointsInCurrentLevel

  // Display badges with corresponding icons
  const badgeIcons: Record<string, React.ReactNode> = {
    "XAI Novice": <Brain className="h-3.5 w-3.5 mr-1" />,
    "XAI Student": <Brain className="h-3.5 w-3.5 mr-1" />,
    "Feature Detective": <Zap className="h-3.5 w-3.5 mr-1" />,
    "Feature Importantist": <BarChart4 className="h-3.5 w-3.5 mr-1" />,
    "Explanation Master": <Star className="h-3.5 w-3.5 mr-1" />,
    "SHAP Expert": <Award className="h-3.5 w-3.5 mr-1" />,
    "XAI Champion": <Trophy className="h-3.5 w-3.5 mr-1" />,
  }

  return (
    <Card>
      <CardHeader className={compact ? "pb-2" : undefined}>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center">
            <Brain className="mr-2 h-5 w-5" /> XAI Learning Profile
          </CardTitle>
          {compact && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setExpanded(!expanded)}
              className="h-8 w-8"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          )}
        </div>
        <CardDescription>
          Track your explainable AI learning journey
        </CardDescription>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pb-2">
          <div className="space-y-6">
            {/* XP and Level */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center">
                  <Trophy className="h-5 w-5 text-yellow-500 mr-2" />
                  <span className="text-xl font-bold">{progress.totalPoints} XP</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Level {level} Explainer
                </div>
              </div>
              
              <div className="flex items-center space-x-1 text-sm bg-primary-foreground rounded-full px-2 py-1">
                <Users className="h-3.5 w-3.5" />
                <span>Top 10%</span>
              </div>
            </div>
            
            {/* Progress to next level */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {level + 1}</span>
                <span>{pointsInCurrentLevel} / 100 XP</span>
              </div>
              <Progress value={percentToNextLevel} className="h-2" />
            </div>
            
            {/* Badges */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Badges Earned ({progress.badges.length})</h4>
              <div className="flex flex-wrap gap-2">
                {progress.badges.map((badge, index) => (
                  <Badge key={index} variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
                    {badgeIcons[badge] || <Medal className="mr-1 h-3.5 w-3.5" />}
                    {badge}
                  </Badge>
                ))}
                {progress.badges.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    Complete lessons and challenges to earn badges
                  </div>
                )}
              </div>
            </div>
            
            {/* Recent activity */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Recent Activity</h4>
              <div className="space-y-2">
                {progress.recentActivity.length > 0 ? (
                  progress.recentActivity.slice(0, 5).map((activity, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded-md">
                      <div className="flex items-center">
                        <div className="w-8 h-8 flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-300 mr-3">
                          <Zap className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{activity.source}</div>
                          <div className="text-xs text-muted-foreground flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {new Date(activity.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm font-medium text-green-600 dark:text-green-400">
                        +{activity.points} XP
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-muted-foreground">
                    No recent activity found
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      )}
      
      <CardFooter className="pt-2">
        <div className="w-full flex justify-between">
          <Button variant="ghost" size="sm" className="text-xs">
            View All Activities
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            Share Progress
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
} 