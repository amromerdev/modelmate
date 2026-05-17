import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6 flex justify-between items-center">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-8 w-32" />
      </div>

      <div className="space-y-6">
        <Skeleton className="h-12 w-full max-w-2xl mx-auto" />

        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-64 w-full" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
              <Skeleton className="h-10 w-32 ml-auto" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
