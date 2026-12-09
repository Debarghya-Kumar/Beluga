import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import {
  ADMIN_STORE_UPDATED_EVENT,
  INITIAL_ADMIN_STUDENTS,
  loadAdminStudents,
  loadKickedStudents,
  saveAdminStudents,
  saveKickedStudents,
} from '@/features/admin/admin-data'
import {
  AdminStudentDetailDialog,
  KickAdminStudentDialog,
} from '@/features/admin/students/AdminStudentDialogs'
import { AdminStudentsSection } from '@/features/admin/students/AdminStudentsSection'
import { AdminStudentsSummaryCards } from '@/features/admin/students/AdminStudentsSummaryCards'
import { STUDENT_STORE_UPDATED_EVENT } from '@/features/student/student-store'
import { toDateKey } from '@/lib/calendar'
import type { AdminStudentDetail, KickedStudentRecord } from '@/types/admin'

export default function AdminStudentsPage() {
  const [students, setStudents] =
    useState<AdminStudentDetail[]>(loadAdminStudents)
  const [kickedStudents, setKickedStudents] =
    useState<KickedStudentRecord[]>(loadKickedStudents)

  const [inspectTarget, setInspectTarget] =
    useState<AdminStudentDetail | null>(null)
  const [kickTarget, setKickTarget] = useState<AdminStudentDetail | null>(null)

  useEffect(() => {
    const syncStore = () => {
      setStudents(loadAdminStudents())
      setKickedStudents(loadKickedStudents())
    }
    window.addEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
    window.addEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    return () => {
      window.removeEventListener(ADMIN_STORE_UPDATED_EVENT, syncStore)
      window.removeEventListener(STUDENT_STORE_UPDATED_EVENT, syncStore)
    }
  }, [])

  const handleConfirmKick = (student: AdminStudentDetail, reason: string) => {
    const todayKey = toDateKey(new Date())
    const nextStudents = students.filter((item) => item.id !== student.id)

    const kickedEntry: KickedStudentRecord = {
      studentId: student.id,
      name: student.name,
      removedAt: todayKey,
      removedByAdminId: 'ADM-2026-0001',
      reason,
      studentSnapshot: student,
    }
    const nextKicked = [
      kickedEntry,
      ...kickedStudents.filter((item) => item.studentId !== student.id),
    ]

    setStudents(nextStudents)
    saveAdminStudents(nextStudents)
    setKickedStudents(nextKicked)
    saveKickedStudents(nextKicked)

    toast.warning(
      `Removed ${student.name} to Kicked accounts with documented audit reason.`,
    )
  }

  const handleRestoreDemoStudents = () => {
    const kickedIds = new Set(kickedStudents.map((item) => item.studentId))
    const unblocked = INITIAL_ADMIN_STUDENTS.filter(
      (item) => !kickedIds.has(item.id),
    )

    if (unblocked.length > 0) {
      setStudents(unblocked)
      saveAdminStudents(unblocked)
      toast.success('Restored available sample student accounts.')
      return
    }

    const demoIds = new Set(INITIAL_ADMIN_STUDENTS.map((item) => item.id))
    const nextKicked = kickedStudents.filter(
      (item) => !demoIds.has(item.studentId),
    )
    setStudents(INITIAL_ADMIN_STUDENTS)
    saveAdminStudents(INITIAL_ADMIN_STUDENTS)
    setKickedStudents(nextKicked)
    saveKickedStudents(nextKicked)
    toast.success('Restored sample student directory.')
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <AdminStudentsSummaryCards
        students={students}
        kickedStudents={kickedStudents}
      />

      <AdminStudentsSection
        students={students}
        onInspectStudent={(student) => setInspectTarget(student)}
        onKickStudent={(student) => setKickTarget(student)}
        onRestoreDemoStudents={handleRestoreDemoStudents}
      />

      <AdminStudentDetailDialog
        student={inspectTarget}
        open={Boolean(inspectTarget)}
        onOpenChange={(open) => {
          if (!open) setInspectTarget(null)
        }}
        onRequestKick={(student) => setKickTarget(student)}
      />

      <KickAdminStudentDialog
        student={kickTarget}
        open={Boolean(kickTarget)}
        onOpenChange={(open) => {
          if (!open) setKickTarget(null)
        }}
        onConfirmKick={handleConfirmKick}
      />
    </div>
  )
}
