import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  RiAddLine,
  RiAlertLine,
  RiAwardLine,
  RiBriefcaseLine,
  RiCalendarLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiGraduationCapLine,
  RiMapPinLine,
  RiPencilLine,
  RiPhoneLine,
  RiRestartLine,
  RiSaveLine,
  RiUserLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { DatePicker } from '@/components/shared/DatePicker'
import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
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
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { EducationFormDialog } from '@/features/student/profile/EducationFormDialog'
import {
  EMPLOYMENT_STATUS_OPTIONS,
  QUALIFICATION_LABELS,
  calculateAge,
  getCategoryErrorCounts,
  resolveProfileCategory,
  type ProfileCategory,
  type ProfileFieldErrorKey,
  type StudentProfileErrors,
} from '@/features/student/profile/student-profile-data'
import { CertificateFormDialog } from '@/features/student/shared/CertificateFormDialog'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { ROUTES } from '@/routes/paths'
import type { Address } from '@/types/common'
import type {
  StudentCertificate,
  StudentEducationEntry,
  StudentProfile,
} from '@/types/student'
import { FAST_TRANSITION } from '@/lib/motion'

type AddressKind = 'present' | 'permanent'
type AddressFieldErrors = Partial<Record<keyof Address, string>>

function pickAddressErrors(
  errors: StudentProfileErrors,
  kind: AddressKind,
): AddressFieldErrors {
  if (kind === 'present') {
    return {
      addressLine: errors.presentAddressLine,
      city: errors.presentCity,
      district: errors.presentDistrict,
      state: errors.presentState,
      pincode: errors.presentPincode,
    }
  }
  return {
    addressLine: errors.permanentAddressLine,
    city: errors.permanentCity,
    district: errors.permanentDistrict,
    state: errors.permanentState,
    pincode: errors.permanentPincode,
  }
}

interface AddressFieldsGroupProps {
  idPrefix: AddressKind
  address: Address
  errors: AddressFieldErrors
  disabled?: boolean
  onChange: <K extends keyof Address>(field: K, value: Address[K]) => void
}

function AddressFieldsGroup({
  idPrefix,
  address,
  errors,
  disabled = false,
  onChange,
}: AddressFieldsGroupProps) {
  const isRequired = !disabled

  return (
    <FieldGroup>
      <Field data-invalid={Boolean(errors.addressLine)}>
        <FieldLabel htmlFor={`student-${idPrefix}-address-line`}>
          Address Line
        </FieldLabel>
        <Input
          id={`student-${idPrefix}-address-line`}
          value={address.addressLine}
          onChange={(event) => onChange('addressLine', event.target.value)}
          placeholder="Street, apartment, or locality"
          aria-invalid={Boolean(errors.addressLine)}
          disabled={disabled}
          required={isRequired}
        />
        <FieldError>{errors.addressLine}</FieldError>
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.city)}>
          <FieldLabel htmlFor={`student-${idPrefix}-city`}>City</FieldLabel>
          <Input
            id={`student-${idPrefix}-city`}
            value={address.city}
            onChange={(event) => onChange('city', event.target.value)}
            placeholder="City"
            aria-invalid={Boolean(errors.city)}
            disabled={disabled}
            required={isRequired}
          />
          <FieldError>{errors.city}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors.district)}>
          <FieldLabel htmlFor={`student-${idPrefix}-district`}>
            District
          </FieldLabel>
          <Input
            id={`student-${idPrefix}-district`}
            value={address.district}
            onChange={(event) => onChange('district', event.target.value)}
            placeholder="District"
            aria-invalid={Boolean(errors.district)}
            disabled={disabled}
            required={isRequired}
          />
          <FieldError>{errors.district}</FieldError>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.state)}>
          <FieldLabel htmlFor={`student-${idPrefix}-state`}>State</FieldLabel>
          <Input
            id={`student-${idPrefix}-state`}
            value={address.state}
            onChange={(event) => onChange('state', event.target.value)}
            placeholder="State"
            aria-invalid={Boolean(errors.state)}
            disabled={disabled}
            required={isRequired}
          />
          <FieldError>{errors.state}</FieldError>
        </Field>

        <Field data-invalid={Boolean(errors.pincode)}>
          <FieldLabel htmlFor={`student-${idPrefix}-pincode`}>
            Pincode
          </FieldLabel>
          <Input
            id={`student-${idPrefix}-pincode`}
            inputMode="numeric"
            maxLength={6}
            value={address.pincode}
            onChange={(event) => onChange('pincode', event.target.value)}
            placeholder="560034"
            aria-invalid={Boolean(errors.pincode)}
            disabled={disabled}
            required={isRequired}
          />
          <FieldError>{errors.pincode}</FieldError>
        </Field>
      </div>
    </FieldGroup>
  )
}

interface ProfileFormSectionsProps {
  profile: StudentProfile
  certificates: StudentCertificate[]
  errors: StudentProfileErrors
  activeTab: ProfileCategory
  onTabChange: (tab: ProfileCategory) => void
  isDirty: boolean
  errorAlertVisible: boolean
  onDismissErrorAlert: () => void
  onUpdateField: <K extends keyof StudentProfile>(
    field: K,
    value: StudentProfile[K],
    errorKey?: ProfileFieldErrorKey,
  ) => void
  onUpdateAddress: <K extends keyof Address>(
    kind: AddressKind,
    field: K,
    value: Address[K],
  ) => void
  onToggleSameAsPresent: (checked: boolean) => void
  onAddEducation: (entry: Omit<StudentEducationEntry, 'id'>) => void
  onUpdateEducationEntry: (
    id: string,
    patch: Omit<StudentEducationEntry, 'id'>,
  ) => void
  onRemoveEducationEntry: (id: string) => void
  onAddCertificate: (cert: Omit<StudentCertificate, 'id' | 'source'>) => void
  onUpdateCertificate: (
    id: string,
    cert: Omit<StudentCertificate, 'id' | 'source'>,
  ) => void
  onRemoveCertificate: (id: string) => void
  onSave: () => void
  onReset: () => void
}

export function ProfileFormSections({
  profile,
  certificates,
  errors,
  activeTab,
  onTabChange,
  isDirty,
  errorAlertVisible,
  onDismissErrorAlert,
  onUpdateField,
  onUpdateAddress,
  onToggleSameAsPresent,
  onAddEducation,
  onUpdateEducationEntry,
  onRemoveEducationEntry,
  onAddCertificate,
  onUpdateCertificate,
  onRemoveCertificate,
  onSave,
  onReset,
}: ProfileFormSectionsProps) {
  const [copiedId, setCopiedId] = useState(false)
  const [copiedErrors, setCopiedErrors] = useState(false)
  const [educationDialogOpen, setEducationDialogOpen] = useState(false)
  const [editingEducation, setEditingEducation] =
    useState<StudentEducationEntry | null>(null)
  const [certDialogOpen, setCertDialogOpen] = useState(false)
  const [editingCert, setEditingCert] = useState<StudentCertificate | null>(
    null,
  )

  const errorMessages = Object.values(errors).filter((msg): msg is string =>
    Boolean(msg),
  )
  const categoryErrors = getCategoryErrorCounts(errors)
  useHeaderTabCounts(ROUTES.student.profile, categoryErrors)
  const age = calculateAge(profile.dateOfBirth)

  const handleCopyStudentId = async () => {
    try {
      await navigator.clipboard.writeText(profile.id)
      setCopiedId(true)
      toast.success(`Copied Student ID "${profile.id}".`)
      setTimeout(() => setCopiedId(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleCopyErrors = async () => {
    try {
      await navigator.clipboard.writeText(errorMessages.join(' | '))
      setCopiedErrors(true)
      toast.success('Validation issues copied to clipboard.')
      setTimeout(() => setCopiedErrors(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col gap-4"
      noValidate
    >
      <AnimatePresence initial={false}>
        {errorAlertVisible && errorMessages.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={FAST_TRANSITION}
          >
            <Alert
              variant="destructive"
              onClose={onDismissErrorAlert}
              closeLabel="Close profile validation alert"
            >
              <RiAlertLine />
              <AlertTitle>Please fix {errorMessages.length} profile fields</AlertTitle>
              <AlertDescription className="flex flex-col gap-2.5">
                <span>{errorMessages.join(' ')}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <ActionTooltip label="Copy validation issues">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleCopyErrors}
                    >
                      {copiedErrors ? <RiCheckLine /> : <RiFileCopyLine />}
                      {copiedErrors ? 'Copied' : 'Copy'}
                    </Button>
                  </ActionTooltip>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={onDismissErrorAlert}
                  >
                    OK
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            onTabChange(resolveProfileCategory(value))
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs
          pathname={ROUTES.student.profile}
          counts={categoryErrors}
          tone="issue"
          ariaLabel="Profile sections"
        />

        <TabsContent value="personal">
          <motion.div
            key="tab-personal"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiUserLine className="size-4 text-primary" />
                Personal Details
              </CardTitle>
              <CardDescription>
                Server-issued Student ID, full name, and birth date.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="student-id">Student ID</FieldLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      id="student-id"
                      value={profile.id}
                      disabled
                      readOnly
                      className="font-mono"
                    />
                    <ActionTooltip label="Copy Student ID">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleCopyStudentId}
                      >
                        {copiedId ? <RiCheckLine /> : <RiFileCopyLine />}
                        {copiedId ? 'Copied' : 'Copy'}
                      </Button>
                    </ActionTooltip>
                  </div>
                  <FieldDescription>
                    Assigned by the backend and locked against client edits.
                  </FieldDescription>
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.name)}>
                    <FieldLabel htmlFor="student-name">Full Name</FieldLabel>
                    <Input
                      id="student-name"
                      value={profile.name}
                      onChange={(event) =>
                        onUpdateField('name', event.target.value, 'name')
                      }
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.name)}
                      required
                    />
                    <FieldError>{errors.name}</FieldError>
                  </Field>

                  <Field data-invalid={Boolean(errors.dateOfBirth)}>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor="student-dob">
                        <RiCalendarLine className="size-3.5" />
                        Date of Birth
                      </FieldLabel>
                      {age !== null ? (
                        <span className="text-xs text-muted-foreground">
                          {age} yrs
                        </span>
                      ) : null}
                    </div>
                    <DatePicker
                      id="student-dob"
                      value={profile.dateOfBirth}
                      onChange={(nextDate) =>
                        onUpdateField('dateOfBirth', nextDate, 'dateOfBirth')
                      }
                      placeholder="Select date of birth"
                      disableFuture
                      ariaInvalid={Boolean(errors.dateOfBirth)}
                    />
                    <FieldError>{errors.dateOfBirth}</FieldError>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="education">
          <motion.div
            key="tab-education"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiGraduationCapLine className="size-4 text-primary" />
                  Education
                </CardTitle>
                <CardDescription>
                  Add degrees, schools, and academic details. Save profile
                  changes below to commit edits.
                </CardDescription>
                <CardAction>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setEditingEducation(null)
                      setEducationDialogOpen(true)
                    }}
                  >
                    <RiAddLine />
                    Add Education
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {profile.educations.length === 0 ? (
                  <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-muted-foreground">
                      No education entries added yet. Add your latest degree or
                      school qualification.
                    </p>
                    <Button
                      type="button"
                      size="xs"
                      onClick={() => {
                        setEditingEducation(null)
                        setEducationDialogOpen(true)
                      }}
                    >
                      <RiAddLine />
                      Add Education
                    </Button>
                  </div>
                ) : (
                  profile.educations.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-3 rounded-lg border p-3.5"
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="font-medium">{entry.institution}</div>
                        <div className="text-xs text-foreground">
                          {QUALIFICATION_LABELS[entry.qualification]} ·{' '}
                          {entry.fieldOfStudy}
                        </div>
                        <div className="text-xs text-muted-foreground tabular-nums">
                          {entry.startYear} - {entry.endYear}
                          {entry.gradeOrPercentage
                            ? ` · Grade: ${entry.gradeOrPercentage}`
                            : ''}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <ActionTooltip label={`Edit ${entry.institution}`}>
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Edit ${entry.institution}`}
                            onClick={() => {
                              setEditingEducation(entry)
                              setEducationDialogOpen(true)
                            }}
                          >
                            <RiPencilLine className="text-muted-foreground" />
                          </Button>
                        </ActionTooltip>
                        <ActionTooltip label={`Remove ${entry.institution}`}>
                          <Button
                            type="button"
                            size="icon-xs"
                            variant="ghost"
                            aria-label={`Remove ${entry.institution}`}
                            onClick={() => onRemoveEducationEntry(entry.id)}
                          >
                            <RiDeleteBinLine className="text-muted-foreground" />
                          </Button>
                        </ActionTooltip>
                      </div>
                    </div>
                  ))
                )}
                {errors.educations ? (
                  <FieldError>{errors.educations}</FieldError>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="certifications">
          <motion.div
            key="tab-certifications"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiAwardLine className="size-4 text-primary" />
                  Licenses &amp; Certifications
                </CardTitle>
                <CardDescription>
                  Manage external credentials and view Skill-Track course
                  certificates synced with Dashboard.
                </CardDescription>
                <CardAction>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setEditingCert(null)
                      setCertDialogOpen(true)
                    }}
                  >
                    <RiAddLine />
                    Add Certification
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {certificates.length === 0 ? (
                  <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-muted-foreground">
                      No certifications added yet. Add an external license or
                      complete a course.
                    </p>
                    <Button
                      type="button"
                      size="xs"
                      onClick={() => {
                        setEditingCert(null)
                        setCertDialogOpen(true)
                      }}
                    >
                      <RiAddLine />
                      Add Certification
                    </Button>
                  </div>
                ) : (
                  certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-start justify-between gap-3 rounded-lg border p-3.5"
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <div className="font-medium">{cert.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {cert.issuer} ·{' '}
                          {cert.source === 'COURSE'
                            ? 'Verified Skill-Track Course'
                            : 'External Credential'}{' '}
                          · Issued {cert.issuedAt}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <ActionTooltip label={`Open credential for ${cert.title}`}>
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${cert.title}`}
                            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <RiExternalLinkLine className="size-3.5" />
                          </a>
                        </ActionTooltip>
                        {cert.source === 'EXTERNAL' ? (
                          <>
                            <ActionTooltip label={`Edit ${cert.title}`}>
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label={`Edit ${cert.title}`}
                                onClick={() => {
                                  setEditingCert(cert)
                                  setCertDialogOpen(true)
                                }}
                              >
                                <RiPencilLine className="text-muted-foreground" />
                              </Button>
                            </ActionTooltip>
                            <ActionTooltip label={`Remove ${cert.title}`}>
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label={`Remove ${cert.title}`}
                                onClick={() => onRemoveCertificate(cert.id)}
                              >
                                <RiDeleteBinLine className="text-muted-foreground" />
                              </Button>
                            </ActionTooltip>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="contact">
          <motion.div
            key="tab-contact"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiPhoneLine className="size-4 text-primary" />
                Phone Numbers
              </CardTitle>
              <CardDescription>
                Primary contact number and an optional backup phone number.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.primaryPhone)}>
                    <FieldLabel htmlFor="student-primary-phone">
                      Primary Phone
                    </FieldLabel>
                    <Input
                      id="student-primary-phone"
                      type="tel"
                      value={profile.primaryPhone}
                      onChange={(event) =>
                        onUpdateField(
                          'primaryPhone',
                          event.target.value,
                          'primaryPhone',
                        )
                      }
                      placeholder="+91 98765 43210"
                      aria-invalid={Boolean(errors.primaryPhone)}
                      required
                    />
                    <FieldError>{errors.primaryPhone}</FieldError>
                  </Field>

                  <Field data-invalid={Boolean(errors.secondaryPhone)}>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor="student-secondary-phone">
                        Secondary Phone (Optional)
                      </FieldLabel>
                      {profile.secondaryPhone ? (
                        <ActionTooltip label="Clear secondary phone">
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() =>
                              onUpdateField(
                                'secondaryPhone',
                                null,
                                'secondaryPhone',
                              )
                            }
                            className="h-auto gap-0.5 px-1.5 py-0.5 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <RiCloseLine className="size-3.5" />
                            Clear
                          </Button>
                        </ActionTooltip>
                      ) : null}
                    </div>
                    <Input
                      id="student-secondary-phone"
                      type="tel"
                      value={profile.secondaryPhone ?? ''}
                      onChange={(event) =>
                        onUpdateField(
                          'secondaryPhone',
                          event.target.value || null,
                          'secondaryPhone',
                        )
                      }
                      placeholder="Optional alternate phone"
                      aria-invalid={Boolean(errors.secondaryPhone)}
                    />
                    <FieldDescription>
                      Stored as null when left blank.
                    </FieldDescription>
                    <FieldError>{errors.secondaryPhone}</FieldError>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="employment">
          <motion.div
            key="tab-employment"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiBriefcaseLine className="size-4 text-primary" />
                Employment Status
              </CardTitle>
              <CardDescription>
                Current work standing, employer (optional), and active or target
                role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.employmentStatus)}>
                    <FieldLabel htmlFor="student-employment-status">
                      Employment Status
                    </FieldLabel>
                    <Select
                      value={profile.employmentStatus}
                      onValueChange={(value) => {
                        if (value) {
                          onUpdateField(
                            'employmentStatus',
                            value,
                            'employmentStatus',
                          )
                        }
                      }}
                    >
                      <SelectTrigger
                        id="student-employment-status"
                        className="w-full"
                      >
                        <SelectValue placeholder="Select employment status">
                          {(value: string | null) =>
                            value || 'Select employment status'
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Current Status</SelectLabel>
                          {EMPLOYMENT_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError>{errors.employmentStatus}</FieldError>
                  </Field>

                  <Field data-invalid={Boolean(errors.currentRole)}>
                    <FieldLabel htmlFor="student-current-role">
                      Current / Target Role
                    </FieldLabel>
                    <Input
                      id="student-current-role"
                      value={profile.currentRole}
                      onChange={(event) =>
                        onUpdateField(
                          'currentRole',
                          event.target.value,
                          'currentRole',
                        )
                      }
                      placeholder="e.g. Backend Developer"
                      aria-invalid={Boolean(errors.currentRole)}
                      required
                    />
                    <FieldError>{errors.currentRole}</FieldError>
                  </Field>
                </div>

                <Field>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor="student-employer">
                      Employer (Optional)
                    </FieldLabel>
                    {profile.employer ? (
                      <ActionTooltip label="Clear employer name">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => onUpdateField('employer', null)}
                          className="h-auto gap-0.5 px-1.5 py-0.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <RiCloseLine className="size-3.5" />
                          Clear
                        </Button>
                      </ActionTooltip>
                    ) : null}
                  </div>
                  <Input
                    id="student-employer"
                    value={profile.employer ?? ''}
                    onChange={(event) =>
                      onUpdateField('employer', event.target.value || null)
                    }
                    placeholder="Leave blank if unemployed or studying full-time"
                  />
                  <FieldDescription>
                    Stored as null when left blank.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="address">
          <motion.div
            key="tab-address"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiMapPinLine className="size-4 text-primary" />
                  Addresses
                </CardTitle>
                <CardDescription>
                  Present residential address and permanent home address.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">
                      Present address
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Where you currently live.
                    </p>
                  </div>
                  <AddressFieldsGroup
                    idPrefix="present"
                    address={profile.presentAddress}
                    errors={pickAddressErrors(errors, 'present')}
                    onChange={(field, value) =>
                      onUpdateAddress('present', field, value)
                    }
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-foreground">
                        Permanent address
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Your permanent home address on record.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="same-as-present-address"
                        checked={profile.sameAsPresentAddress}
                        onCheckedChange={(checked) =>
                          onToggleSameAsPresent(Boolean(checked))
                        }
                      />
                      <Label
                        htmlFor="same-as-present-address"
                        className="cursor-pointer font-normal text-foreground"
                      >
                        Same as present address
                      </Label>
                    </div>
                  </div>
                  <AddressFieldsGroup
                    idPrefix="permanent"
                    address={
                      profile.sameAsPresentAddress
                        ? profile.presentAddress
                        : profile.permanentAddress
                    }
                    errors={pickAddressErrors(errors, 'permanent')}
                    disabled={profile.sameAsPresentAddress}
                    onChange={(field, value) =>
                      onUpdateAddress('permanent', field, value)
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      <AnimatePresence initial={false}>
        {isDirty ? (
          <motion.div
            key="profile-floating-save-bar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={FAST_TRANSITION}
            className="sticky bottom-4 z-10 mt-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card/95 px-4 py-3 shadow-lg ring-1 ring-foreground/5 backdrop-blur-xs"
          >
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className="size-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>You have unsaved changes across profile tabs.</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ActionTooltip label="Discard unsaved profile changes">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onReset}
                >
                  <RiRestartLine />
                  Discard Changes
                </Button>
              </ActionTooltip>
              <ActionTooltip label="Save profile updates">
                <Button type="submit" size="sm">
                  <RiSaveLine />
                  Save Profile
                </Button>
              </ActionTooltip>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <EducationFormDialog
        open={educationDialogOpen}
        initialEntry={editingEducation}
        onOpenChange={(open) => {
          setEducationDialogOpen(open)
          if (!open) setEditingEducation(null)
        }}
        onSave={(entry) => {
          if (editingEducation) {
            onUpdateEducationEntry(editingEducation.id, entry)
          } else {
            onAddEducation(entry)
          }
        }}
      />

      <CertificateFormDialog
        open={certDialogOpen}
        initialCertificate={editingCert}
        onOpenChange={(open) => {
          setCertDialogOpen(open)
          if (!open) setEditingCert(null)
        }}
        onSave={(cert) => {
          if (editingCert) {
            onUpdateCertificate(editingCert.id, cert)
          } else {
            onAddCertificate(cert)
          }
        }}
      />
    </form>
  )
}
