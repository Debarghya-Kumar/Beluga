import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  QUALIFICATION_LABELS,
  QUALIFICATION_OPTIONS,
} from '@/features/student/profile/student-profile-data'
import type { QualificationLevel } from '@/types/common'
import type { StudentEducationEntry } from '@/types/student'

interface EducationFormDialogProps {
  open: boolean
  initialEntry: StudentEducationEntry | null
  onOpenChange: (open: boolean) => void
  onSave: (entry: Omit<StudentEducationEntry, 'id'>) => void
}

function EducationDialogForm({
  initialEntry,
  onClose,
  onSave,
}: {
  initialEntry: StudentEducationEntry | null
  onClose: () => void
  onSave: (entry: Omit<StudentEducationEntry, 'id'>) => void
}) {
  const [qualification, setQualification] = useState<QualificationLevel>(
    () => initialEntry?.qualification ?? 'undergrad',
  )
  const [institution, setInstitution] = useState(
    () => initialEntry?.institution ?? '',
  )
  const [fieldOfStudy, setFieldOfStudy] = useState(
    () => initialEntry?.fieldOfStudy ?? '',
  )
  const [startYear, setStartYear] = useState(
    () => initialEntry?.startYear ?? '',
  )
  const [endYear, setEndYear] = useState(() => initialEntry?.endYear ?? '')
  const [gradeOrPercentage, setGradeOrPercentage] = useState(
    () => initialEntry?.gradeOrPercentage ?? '',
  )

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const trimmedInstitution = institution.trim()
    const trimmedField = fieldOfStudy.trim()
    const trimmedStart = startYear.trim()
    const trimmedEnd = endYear.trim()

    if (trimmedInstitution.length < 2 || trimmedField.length < 2) {
      toast.error('Enter both institution name and field of study.')
      return
    }

    if (
      !/^(19|20)\d{2}$/.test(trimmedStart) ||
      !/^(19|20)\d{2}$/.test(trimmedEnd)
    ) {
      toast.error('Start year and end year must be valid 4-digit years.')
      return
    }

    if (Number(trimmedEnd) < Number(trimmedStart)) {
      toast.error('End year cannot be earlier than start year.')
      return
    }

    const trimmedGrade = gradeOrPercentage.trim()

    onSave({
      qualification,
      institution: trimmedInstitution,
      fieldOfStudy: trimmedField,
      startYear: trimmedStart,
      endYear: trimmedEnd,
      gradeOrPercentage: trimmedGrade.length > 0 ? trimmedGrade : null,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {initialEntry ? 'Edit Education' : 'Add Education'}
        </DialogTitle>
        <DialogDescription>
          Add a degree, diploma, or school record to your profile.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edu-dialog-level">Qualification Level</Label>
          <Select
            value={qualification}
            onValueChange={(value) => {
              if (value) setQualification(value as QualificationLevel)
            }}
          >
            <SelectTrigger id="edu-dialog-level" className="w-full">
              <SelectValue>
                {(value: string | null) =>
                  QUALIFICATION_LABELS[
                    (value as QualificationLevel) ?? 'undergrad'
                  ] ?? 'Undergraduate (UG)'
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Academic Qualification</SelectLabel>
                {QUALIFICATION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edu-dialog-school">School / College / University</Label>
          <Input
            id="edu-dialog-school"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g. RV College of Engineering"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edu-dialog-field">Degree / Field of Study</Label>
          <Input
            id="edu-dialog-field"
            value={fieldOfStudy}
            onChange={(e) => setFieldOfStudy(e.target.value)}
            placeholder="e.g. B.E. in Computer Science & Engineering"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edu-dialog-start">Start Year</Label>
            <Input
              id="edu-dialog-start"
              value={startYear}
              onChange={(e) => setStartYear(e.target.value)}
              placeholder="2019"
              maxLength={4}
              inputMode="numeric"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edu-dialog-end">End / Expected Year</Label>
            <Input
              id="edu-dialog-end"
              value={endYear}
              onChange={(e) => setEndYear(e.target.value)}
              placeholder="2023"
              maxLength={4}
              inputMode="numeric"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edu-dialog-grade">Grade / CGPA (optional)</Label>
          <Input
            id="edu-dialog-grade"
            value={gradeOrPercentage}
            onChange={(e) => setGradeOrPercentage(e.target.value)}
            placeholder="e.g. 8.7 CGPA or 91%"
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          {initialEntry ? 'Update Education' : 'Add Education'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function EducationFormDialog({
  open,
  initialEntry,
  onOpenChange,
  onSave,
}: EducationFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? (
          <EducationDialogForm
            key={initialEntry?.id ?? 'new'}
            initialEntry={initialEntry}
            onClose={() => onOpenChange(false)}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
