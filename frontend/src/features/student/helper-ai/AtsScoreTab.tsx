import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  RiArrowRightLine,
  RiBarChartBoxLine,
  RiCheckboxCircleLine,
  RiCheckLine,
  RiCloseCircleLine,
  RiErrorWarningLine,
  RiFileCheckLine,
  RiFileCopyLine,
  RiRestartLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { ResumeSourceControls } from '@/features/student/helper-ai/ResumeSourceControls'
import {
  formatAtsReportText,
  type AtsAnalysisResult,
  type AtsCheckStatus,
  type AtsRatingLabel,
} from '@/features/student/helper-ai/resume-evaluator'
import type { CatalogCareerRole } from '@/features/student/roles/student-roles-data'
import { FAST_TRANSITION } from '@/lib/motion'
import type { StudentResume } from '@/types/student'

interface AtsScoreTabProps {
  resumes: StudentResume[]
  roles: CatalogCareerRole[]
  resumeSource: string
  customFileName: string | null
  pendingBinaryFileName: string | null
  resumeText: string
  targetRoleId: string
  jobDescription: string
  hasUnsyncedChanges: boolean
  isAnalyzing: boolean
  snapshotTargetRole: CatalogCareerRole | null
  analysis: AtsAnalysisResult
  onSelectResumeSource: (source: string) => void
  onUploadFile: (file: File) => void
  onResumeTextChange: (text: string) => void
  onSelectTargetRole: (roleId: string) => void
  onJobDescriptionChange: (jd: string) => void
  onFillSampleJd: () => void
  onRunAtsAnalysis: () => void
  onOpenSkillGapTab: () => void
  onOpenSuggestionsTab: () => void
}

function getRatingBadgeClass(rating: AtsRatingLabel): string {
  if (rating === 'Strong match') {
    return 'border-primary/30 bg-primary/10 text-primary'
  }
  if (rating === 'Fair match') {
    return 'border-border bg-secondary text-secondary-foreground'
  }
  return 'border-destructive/30 bg-destructive/10 text-destructive'
}

function renderCheckIcon(status: AtsCheckStatus) {
  if (status === 'pass') {
    return (
      <RiCheckboxCircleLine className="mt-0.5 size-4 shrink-0 text-primary" />
    )
  }
  if (status === 'warn') {
    return (
      <RiErrorWarningLine className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
    )
  }
  return <RiCloseCircleLine className="mt-0.5 size-4 shrink-0 text-destructive" />
}

export function AtsScoreTab({
  resumes,
  roles,
  resumeSource,
  customFileName,
  pendingBinaryFileName,
  resumeText,
  targetRoleId,
  jobDescription,
  hasUnsyncedChanges,
  isAnalyzing,
  snapshotTargetRole,
  analysis,
  onSelectResumeSource,
  onUploadFile,
  onResumeTextChange,
  onSelectTargetRole,
  onJobDescriptionChange,
  onFillSampleJd,
  onRunAtsAnalysis,
  onOpenSkillGapTab,
  onOpenSuggestionsTab,
}: AtsScoreTabProps) {
  const [copiedReport, setCopiedReport] = useState(false)

  const roleLabelMap: Record<string, string> = {
    custom: 'Custom job description only',
  }
  for (const role of roles) {
    roleLabelMap[role.id] = role.title
  }

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0

  const handleCopyReport = async () => {
    const targetLabel = snapshotTargetRole
      ? snapshotTargetRole.title
      : 'Custom job description'
    try {
      await navigator.clipboard.writeText(
        formatAtsReportText(analysis, targetLabel),
      )
      setCopiedReport(true)
      toast.success('Copied ATS score report to clipboard.')
      setTimeout(() => setCopiedReport(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <motion.div
      key="helper-ats-score"
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={FAST_TRANSITION}
      className="flex flex-col gap-4 md:gap-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiFileCheckLine className="size-4 text-primary" />
            ATS Resume Score Checker
          </CardTitle>
          <CardDescription>
            Check keyword match, section structure, quantified impact, and
            readability against a target role or job description.
          </CardDescription>
          <CardAction>
            <ActionTooltip label="Open Skill-Gap Check tab">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onOpenSkillGapTab}
              >
                Skill-Gap Check
              </Button>
            </ActionTooltip>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <ResumeSourceControls
            idPrefix="ats"
            resumes={resumes}
            resumeSource={resumeSource}
            customFileName={customFileName}
            pendingBinaryFileName={pendingBinaryFileName}
            resumeText={resumeText}
            textareaLabel="Resume Content"
            textareaMeta={`${wordCount} words`}
            textareaPlaceholder="Paste your full resume text including contact details, experience bullets, education, and skills..."
            textareaRows={5}
            onSelectResumeSource={onSelectResumeSource}
            onUploadFile={onUploadFile}
            onResumeTextChange={onResumeTextChange}
            rightSlot={
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ats-target-role">Benchmark Role</Label>
                <Select
                  value={targetRoleId}
                  onValueChange={(value) => {
                    if (value) onSelectTargetRole(value)
                  }}
                >
                  <SelectTrigger
                    id="ats-target-role"
                    className="w-full"
                    aria-label="Select benchmark role for ATS score"
                  >
                    <SelectValue>
                      {(value: string | null) =>
                        roleLabelMap[value ?? 'custom'] ??
                        'Custom job description only'
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Career Roles</SelectLabel>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.title}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">
                        Custom job description only
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            }
          />

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ats-job-description">Target Job Description</Label>
              {targetRoleId !== 'custom' ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={onFillSampleJd}
                >
                  <RiRestartLine />
                  Fill Sample JD
                </Button>
              ) : null}
            </div>
            <Textarea
              id="ats-job-description"
              rows={4}
              value={jobDescription}
              onChange={(event) => onJobDescriptionChange(event.target.value)}
              placeholder="Paste requirements, responsibilities, or tools from the job listing..."
              className="text-xs leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <p className="text-xs text-muted-foreground">
              {hasUnsyncedChanges
                ? 'Inputs changed. Run an ATS check to refresh your score.'
                : `Scored against ${snapshotTargetRole ? snapshotTargetRole.title : 'custom job description'}.`}
            </p>
            <div className="flex items-center gap-2">
              <ActionTooltip label="Copy ATS score summary">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyReport}
                >
                  {copiedReport ? <RiCheckLine /> : <RiFileCopyLine />}
                  {copiedReport ? 'Copied' : 'Copy Report'}
                </Button>
              </ActionTooltip>
              <Button
                type="button"
                size="sm"
                disabled={isAnalyzing}
                onClick={onRunAtsAnalysis}
              >
                <RiFileCheckLine />
                {isAnalyzing ? 'Scoring...' : 'Run ATS Check'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiBarChartBoxLine className="size-4 text-primary" />
            ATS Score Breakdown
          </CardTitle>
          <CardDescription>
            {analysis.overallScore}/100 overall ATS score (
            {analysis.ratingLabel.toLowerCase()})
          </CardDescription>
          {analysis.missingKeywords.length > 0 ? (
            <CardAction>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenSuggestionsTab}
              >
                Course Suggestions
                <RiArrowRightLine />
              </Button>
            </CardAction>
          ) : null}
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          {isAnalyzing ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-16 w-full rounded-lg" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-semibold tracking-tight tabular-nums">
                      {analysis.overallScore}
                    </span>
                    <span className="text-sm text-muted-foreground">/100</span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getRatingBadgeClass(analysis.ratingLabel)}`}
                    >
                      {analysis.ratingLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                    <span>{analysis.wordCount} words</span>
                    <span>{analysis.bulletCount} bullets</span>
                    <span>{analysis.metricCount} metrics</span>
                    <span>{analysis.actionVerbCount} action verbs</span>
                  </div>
                </div>
                <Progress value={analysis.overallScore} className="h-2" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {analysis.categories.map((category) => {
                  const percent =
                    category.maxScore > 0
                      ? Math.round((category.score / category.maxScore) * 100)
                      : 0
                  return (
                    <div
                      key={category.id}
                      className="flex flex-col gap-2 rounded-lg border p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">
                          {category.label}
                        </span>
                        <span className="text-xs font-semibold text-foreground tabular-nums">
                          {category.score}/{category.maxScore}
                        </span>
                      </div>
                      <Progress value={percent} className="h-1.5" />
                      <p className="text-xs text-muted-foreground">
                        {category.summary}
                      </p>
                    </div>
                  )
                })}
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium text-foreground">
                    Matched keywords ({analysis.matchedKeywords.length})
                  </h3>
                  {analysis.matchedKeywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.matchedKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="inline-flex items-center rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No target keywords detected in your resume text yet.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium text-foreground">
                    Missing keywords ({analysis.missingKeywords.length})
                  </h3>
                  {analysis.missingKeywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.missingKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className="inline-flex items-center rounded-md border border-dashed border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-muted-foreground"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      All target keywords were found in your resume text.
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex flex-col gap-2.5">
                  <h3 className="text-xs font-medium text-foreground">
                    ATS checks
                  </h3>
                  <div className="flex flex-col gap-2">
                    {analysis.checks.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-2.5 rounded-lg border p-2.5"
                      >
                        {renderCheckIcon(item.status)}
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-xs font-medium text-foreground">
                            {item.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.detail}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <h3 className="text-xs font-medium text-foreground">
                    Next fixes
                  </h3>
                  {analysis.suggestions.length > 0 ? (
                    <ol className="flex flex-col gap-2">
                      {analysis.suggestions.map((suggestion, index) => (
                        <li
                          key={suggestion}
                          className="flex items-start gap-2.5 rounded-lg border bg-muted/20 p-2.5 text-xs leading-relaxed text-foreground"
                        >
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary tabular-nums">
                            {index + 1}
                          </span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                      Your resume meets all checked ATS structure, keyword, and
                      metric criteria.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
