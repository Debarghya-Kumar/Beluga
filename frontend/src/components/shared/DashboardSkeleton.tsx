import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const SUMMARY_CARD_INDICES = [0, 1, 2, 3]
const ROW_INDICES = [0, 1, 2]

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading dashboard"
      className="flex flex-col gap-4 md:gap-6"
    >
      <span className="sr-only">Loading dashboard content...</span>

      <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {SUMMARY_CARD_INDICES.map((index) => (
          <Card key={index} className="@container/card">
            <CardHeader>
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-1 h-8 w-16" />
              <CardAction>
                <Skeleton className="h-4 w-12" />
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-1 flex-col items-start gap-1.5">
              <Skeleton className="h-3.5 w-44 max-w-full" />
              <Skeleton className="h-3 w-36 max-w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-1 h-3.5 w-60 max-w-full" />
            <CardAction>
              <Skeleton className="h-8 w-20 rounded-md" />
            </CardAction>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-44 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-1 h-3.5 w-64 max-w-full" />
            <CardAction>
              <Skeleton className="h-8 w-24 rounded-md" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {ROW_INDICES.map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-3 rounded-lg border p-3.5"
              >
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-52 max-w-full" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <Skeleton className="h-7 w-16 rounded-md" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
