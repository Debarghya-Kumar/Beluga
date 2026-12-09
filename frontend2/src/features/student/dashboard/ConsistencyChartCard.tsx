import { useMemo, useState } from 'react'
import { RiLineChartLine } from '@remixicon/react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { AnimatedSection } from '@/components/shared/MotionPrimitives'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  formatStudyDuration,
  type StudyConsistencyPoint,
} from '@/features/student/dashboard/student-dashboard-data'

type ConsistencyRange = '7d' | '14d'

const RANGE_STORAGE_KEY = 'skilltrack-dashboard-consistency-range'

const chartConfig = {
  minutes: {
    label: 'Study Minutes',
    color: 'var(--primary)',
  },
} satisfies ChartConfig

function readStoredRange(): ConsistencyRange {
  try {
    const raw = localStorage.getItem(RANGE_STORAGE_KEY)
    if (raw === '7d' || raw === '14d') {
      return raw
    }
  } catch {
    // Ignore storage access errors
  }
  return '14d'
}

function writeStoredRange(range: ConsistencyRange) {
  try {
    localStorage.setItem(RANGE_STORAGE_KEY, range)
  } catch {
    // Ignore storage access errors
  }
}

interface ConsistencyChartCardProps {
  data: ReadonlyArray<StudyConsistencyPoint>
  embedded?: boolean
}

export function ConsistencyChartCard({
  data,
  embedded = false,
}: ConsistencyChartCardProps) {
  const [range, setRangeState] = useState<ConsistencyRange>(readStoredRange)

  const setRange = (next: ConsistencyRange) => {
    setRangeState(next)
    writeStoredRange(next)
  }

  const visibleData = useMemo(() => {
    const count = range === '7d' ? 7 : 14
    return data.slice(-count)
  }, [data, range])

  const stats = useMemo(() => {
    const totalMinutes = visibleData.reduce((sum, item) => sum + item.minutes, 0)
    const activeDays = visibleData.filter((item) => item.minutes > 0).length
    const avgMinutes =
      visibleData.length > 0 ? Math.round(totalMinutes / visibleData.length) : 0
    return { totalMinutes, activeDays, avgMinutes }
  }, [visibleData])

  const cardNode = (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RiLineChartLine className="size-4 text-primary" />
          Study Consistency
        </CardTitle>
        <CardDescription>
          {stats.activeDays}/{visibleData.length} active days ·{' '}
          {formatStudyDuration(stats.totalMinutes)} total · {stats.avgMinutes}m
          daily average
        </CardDescription>
        <CardAction>
          <div
            role="group"
            aria-label="Select consistency time range"
            className="inline-flex h-8 items-center gap-0.5 rounded-lg bg-muted p-[3px]"
          >
            <ActionTooltip label="Show last 7 days">
              <Button
                type="button"
                size="xs"
                variant={range === '7d' ? 'outline' : 'ghost'}
                className={
                  range === '7d'
                    ? 'h-6.5 border-transparent bg-background shadow-xs dark:border-input dark:bg-input/40'
                    : 'h-6.5 text-muted-foreground hover:text-foreground'
                }
                aria-pressed={range === '7d'}
                onClick={() => setRange('7d')}
              >
                7D
              </Button>
            </ActionTooltip>
            <ActionTooltip label="Show last 14 days">
              <Button
                type="button"
                size="xs"
                variant={range === '14d' ? 'outline' : 'ghost'}
                className={
                  range === '14d'
                    ? 'h-6.5 border-transparent bg-background shadow-xs dark:border-input dark:bg-input/40'
                    : 'h-6.5 text-muted-foreground hover:text-foreground'
                }
                aria-pressed={range === '14d'}
                onClick={() => setRange('14d')}
              >
                14D
              </Button>
            </ActionTooltip>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center px-2 pt-1 sm:px-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-48 w-full"
        >
          <LineChart
            data={visibleData}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={16}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={38}
              tickFormatter={(value) => `${value}m`}
            />
            <ChartTooltip
              cursor={{ stroke: 'var(--border)', strokeDasharray: '3 3' }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  formatter={(value, _name, item) => {
                    const point = item?.payload as
                      | StudyConsistencyPoint
                      | undefined
                    const lessons = point?.lessonsCompleted ?? 0
                    return (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">Study time</span>
                        <span className="font-mono font-medium tabular-nums">
                          {value}m · {lessons}{' '}
                          {lessons === 1 ? 'lesson' : 'lessons'}
                        </span>
                      </div>
                    )
                  }}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="minutes"
              stroke="var(--color-minutes)"
              strokeWidth={2}
              dot={{
                r: 3,
                fill: 'var(--background)',
                stroke: 'var(--color-minutes)',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 5,
                fill: 'var(--color-minutes)',
                stroke: 'var(--background)',
                strokeWidth: 2,
              }}
              animationDuration={420}
              animationEasing="ease-out"
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )

  if (embedded) {
    return cardNode
  }

  return <AnimatedSection className="px-4 lg:px-6">{cardNode}</AnimatedSection>
}
