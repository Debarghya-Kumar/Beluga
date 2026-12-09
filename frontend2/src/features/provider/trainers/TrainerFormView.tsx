import { useState } from 'react'
import {
  RiAlertLine,
  RiBookOpenLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiSaveLine,
  RiUserAddLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { COURSE_STATUS_LABELS } from '@/features/provider/courses/provider-courses-data'
import {
  EMPTY_TRAINER_ADDRESS,
  normalizeTrainerDraft,
  validateTrainerDraft,
  type TrainerFieldErrorKey,
  type TrainerFormDraft,
  type TrainerFormErrors,
} from '@/features/provider/trainers/provider-trainers-data'
import type { Address } from '@/types/common'
import type { ProviderCourse, Trainer } from '@/types/provider'

interface TrainerFormViewProps {
  initialTrainer: Trainer | null
  courses: ProviderCourse[]
  onSave: (
    payload: Omit<Trainer, 'id' | 'avgRating'>,
    existingId: string | null,
  ) => void
  onCancel: () => void
}

function buildInitialDraft(trainer: Trainer | null): TrainerFormDraft {
  if (!trainer) {
    return {
      name: '',
      qualifications: '',
      primaryPhone: '',
      secondaryPhone: '',
      address: { ...EMPTY_TRAINER_ADDRESS },
      courseIds: [],
    }
  }

  return {
    name: trainer.name,
    qualifications: trainer.qualifications,
    primaryPhone: trainer.primaryPhone,
    secondaryPhone: trainer.secondaryPhone ?? '',
    address: { ...trainer.address },
    courseIds: [...trainer.courseIds],
  }
}

export function TrainerFormView({
  initialTrainer,
  courses,
  onSave,
  onCancel,
}: TrainerFormViewProps) {
  const isEditing = initialTrainer !== null
  const [draft, setDraft] = useState<TrainerFormDraft>(() =>
    buildInitialDraft(initialTrainer),
  )
  const [errors, setErrors] = useState<TrainerFormErrors>({})

  const clearError = (key: TrainerFieldErrorKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const updateAddressField = <K extends keyof Address>(
    field: K,
    value: Address[K],
  ) => {
    setDraft((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }))
    clearError(field)
  }

  const toggleCourse = (courseId: string) => {
    setDraft((prev) => {
      const exists = prev.courseIds.includes(courseId)
      return {
        ...prev,
        courseIds: exists
          ? prev.courseIds.filter((id) => id !== courseId)
          : [...prev.courseIds, courseId],
      }
    })
  }

  const handleReset = () => {
    setDraft(buildInitialDraft(initialTrainer))
    setErrors({})
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors = validateTrainerDraft(draft)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error('Please review the highlighted trainer fields.')
      return
    }

    const normalized = normalizeTrainerDraft(draft)
    onSave(normalized, initialTrainer?.id ?? null)
  }

  const errorMessages = Object.values(errors).filter((msg): msg is string =>
    Boolean(msg),
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {errorMessages.length > 0 ? (
        <Alert variant="destructive">
          <RiAlertLine />
          <AlertTitle>
            Please resolve {errorMessages.length}{' '}
            {errorMessages.length === 1 ? 'field' : 'fields'}
          </AlertTitle>
          <AlertDescription>{errorMessages.join(' ')}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiGraduationCapLine className="size-4 text-primary" />
            {isEditing
              ? `Edit Trainer (${initialTrainer.id})`
              : 'Add New Trainer'}
          </CardTitle>
          <CardDescription>
            Enter full name and academic or industry qualifications.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            {isEditing ? (
              <Field>
                <FieldLabel htmlFor="trainer-id">Trainer ID</FieldLabel>
                <Input
                  id="trainer-id"
                  value={initialTrainer.id}
                  disabled
                  readOnly
                  className="font-mono"
                />
                <FieldDescription>
                  Server-assigned instructor identifier.
                </FieldDescription>
              </Field>
            ) : null}

            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="trainer-name">Name</FieldLabel>
              <Input
                id="trainer-name"
                value={draft.name}
                onChange={(event) => {
                  setDraft((prev) => ({ ...prev, name: event.target.value }))
                  clearError('name')
                }}
                placeholder="e.g. Dr. Kavita Rao"
              />
              {errors.name ? <FieldError>{errors.name}</FieldError> : null}
            </Field>

            <Field data-invalid={Boolean(errors.qualifications)}>
              <FieldLabel htmlFor="trainer-qualifications">
                Qualifications
              </FieldLabel>
              <Textarea
                id="trainer-qualifications"
                rows={3}
                value={draft.qualifications}
                onChange={(event) => {
                  setDraft((prev) => ({
                    ...prev,
                    qualifications: event.target.value,
                  }))
                  clearError('qualifications')
                }}
                placeholder="e.g. M.Tech Distributed Systems, Certified Kubernetes Administrator (CKA)"
              />
              {errors.qualifications ? (
                <FieldError>{errors.qualifications}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiPhoneLine className="size-4 text-primary" />
            Contact Numbers
          </CardTitle>
          <CardDescription>
            Primary contact is required; secondary phone is optional.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.primaryPhone)}>
              <FieldLabel htmlFor="trainer-primary-phone">
                Primary Phone
              </FieldLabel>
              <Input
                id="trainer-primary-phone"
                type="tel"
                value={draft.primaryPhone}
                onChange={(event) => {
                  setDraft((prev) => ({
                    ...prev,
                    primaryPhone: event.target.value,
                  }))
                  clearError('primaryPhone')
                }}
                placeholder="+91 98765 43210"
              />
              {errors.primaryPhone ? (
                <FieldError>{errors.primaryPhone}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(errors.secondaryPhone)}>
              <FieldLabel htmlFor="trainer-secondary-phone">
                Secondary Phone (optional)
              </FieldLabel>
              <Input
                id="trainer-secondary-phone"
                type="tel"
                value={draft.secondaryPhone}
                onChange={(event) => {
                  setDraft((prev) => ({
                    ...prev,
                    secondaryPhone: event.target.value,
                  }))
                  clearError('secondaryPhone')
                }}
                placeholder="Optional backup number"
              />
              {errors.secondaryPhone ? (
                <FieldError>{errors.secondaryPhone}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiMapPinLine className="size-4 text-primary" />
            Address
          </CardTitle>
          <CardDescription>
            Street address, city, district, state, and 6-digit pincode.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.addressLine)}>
              <FieldLabel htmlFor="trainer-address-line">
                Address Line
              </FieldLabel>
              <Input
                id="trainer-address-line"
                value={draft.address.addressLine}
                onChange={(event) =>
                  updateAddressField('addressLine', event.target.value)
                }
                placeholder="Street, building, or locality"
              />
              {errors.addressLine ? (
                <FieldError>{errors.addressLine}</FieldError>
              ) : null}
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field data-invalid={Boolean(errors.city)}>
                <FieldLabel htmlFor="trainer-city">City</FieldLabel>
                <Input
                  id="trainer-city"
                  value={draft.address.city}
                  onChange={(event) =>
                    updateAddressField('city', event.target.value)
                  }
                  placeholder="Bengaluru"
                />
                {errors.city ? <FieldError>{errors.city}</FieldError> : null}
              </Field>

              <Field data-invalid={Boolean(errors.district)}>
                <FieldLabel htmlFor="trainer-district">District</FieldLabel>
                <Input
                  id="trainer-district"
                  value={draft.address.district}
                  onChange={(event) =>
                    updateAddressField('district', event.target.value)
                  }
                  placeholder="Bengaluru Urban"
                />
                {errors.district ? (
                  <FieldError>{errors.district}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.state)}>
                <FieldLabel htmlFor="trainer-state">State</FieldLabel>
                <Input
                  id="trainer-state"
                  value={draft.address.state}
                  onChange={(event) =>
                    updateAddressField('state', event.target.value)
                  }
                  placeholder="Karnataka"
                />
                {errors.state ? (
                  <FieldError>{errors.state}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.pincode)}>
                <FieldLabel htmlFor="trainer-pincode">Pincode</FieldLabel>
                <Input
                  id="trainer-pincode"
                  inputMode="numeric"
                  maxLength={6}
                  value={draft.address.pincode}
                  onChange={(event) =>
                    updateAddressField('pincode', event.target.value)
                  }
                  placeholder="560008"
                />
                {errors.pincode ? (
                  <FieldError>{errors.pincode}</FieldError>
                ) : null}
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiBookOpenLine className="size-4 text-primary" />
            Courses Teaching In (optional)
          </CardTitle>
          <CardDescription>
            Select courses taught by this instructor. You can change course
            assignments anytime.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {courses.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
              No courses in your catalog yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {courses.map((course) => {
                const checked = draft.courseIds.includes(course.id)
                const checkboxId = `trainer-course-${course.id}`

                return (
                  <label
                    key={course.id}
                    htmlFor={checkboxId}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/30"
                  >
                    <Checkbox
                      id={checkboxId}
                      checked={checked}
                      onCheckedChange={() => toggleCourse(course.id)}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-foreground sm:text-sm">
                          {course.name}
                        </span>
                        <Badge
                          variant={
                            course.status === 'DISCONTINUED'
                              ? 'destructive'
                              : 'outline'
                          }
                          className="text-[11px]"
                        >
                          {COURSE_STATUS_LABELS[course.status]}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {course.level}, {course.durationDays} days
                      </p>
                    </div>
                  </label>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          <RiRestartLine />
          Reset
        </Button>
        <Button type="submit">
          {isEditing ? <RiSaveLine /> : <RiUserAddLine />}
          {isEditing ? 'Save Changes' : 'Add Trainer'}
        </Button>
      </div>
    </form>
  )
}
