import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { CollapsibleSummarySection } from '@/components/shared/CollapsibleSummarySection'
import { ConsistencyChartCard } from '@/features/student/dashboard/ConsistencyChartCard'
import {
  formatStudyDuration,
  type StudentUpcomingItem,
  type StudyConsistencyPoint,
} from '@/features/student/dashboard/student-dashboard-data'
import { UpcomingScheduleCard } from '@/features/student/dashboard/UpcomingScheduleCard'
import {
  STUDENT_STORE_UPDATED_EVENT,
  loadStudentUpcomingItems,
  saveStudentUpcomingItems,
} from '@/features/student/student-store'

interface StudyOverviewSectionProps {
  data: ReadonlyArray<StudyConsistencyPoint>
}

export function StudyOverviewSection({ data }: StudyOverviewSectionProps) {
  const [upcomingItems, setUpcomingItems] = useState<StudentUpcomingItem[]>(
    loadStudentUpcomingItems,
  )

  useEffect(() => {
    const syncStore = () => {
      setUpcomingItems(loadStudentUpcomingItems())
    }
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const summaryText = useMemo(() => {
    const activeDays = data.filter((point) => point.minutes > 0).length
    const totalMinutes = data.reduce((sum, point) => sum + point.minutes, 0)
    const pendingUpcoming = upcomingItems.filter((item) => !item.completed).length
    return `${activeDays}/${data.length} active days · ${formatStudyDuration(totalMinutes)} studied · ${pendingUpcoming} upcoming`
  }, [data, upcomingItems])

  const handleAddUpcomingItem = (nextItem: Omit<StudentUpcomingItem, 'id'>) => {
    const created: StudentUpcomingItem = {
      ...nextItem,
      id: `up-${Date.now()}`,
    }
    setUpcomingItems((prev) => {
      const next = [created, ...prev]
      saveStudentUpcomingItems(next)
      return next
    })
    toast.success(`Added "${created.title}" to upcoming schedule.`)
  }

  const handleToggleComplete = (id: string) => {
    setUpcomingItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      )
      saveStudentUpcomingItems(next)
      return next
    })
  }

  const handleRemoveItem = (id: string) => {
    setUpcomingItems((prev) => {
      const next = prev.filter((item) => item.id !== id)
      saveStudentUpcomingItems(next)
      return next
    })
    toast.success('Removed item from upcoming schedule.')
  }

  return (
    <CollapsibleSummarySection
      storageKey="skilltrack-summary-student-consistency"
      title="Study Consistency & Upcoming"
      summary={summaryText}
    >
      <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2">
        <ConsistencyChartCard data={data} embedded />
        <UpcomingScheduleCard
          items={upcomingItems}
          onAddItem={handleAddUpcomingItem}
          onToggleComplete={handleToggleComplete}
          onRemoveItem={handleRemoveItem}
        />
      </div>
    </CollapsibleSummarySection>
  )
}
