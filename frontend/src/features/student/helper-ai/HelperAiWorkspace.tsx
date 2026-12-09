import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  RiAddLine,
  RiAlertLine,
  RiArrowRightLine,
  RiBookOpenLine,
  RiCheckLine,
  RiFileCheckLine,
  RiFileCopyLine,
  RiFileTextLine,
  RiPlayCircleLine,
  RiRestartLine,
  RiSparkling2Line,
  RiStarFill,
  RiTimeLine,
  RiUserFollowLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { AiChatPanel } from '@/features/ai-assistant/AiChatPanel'
import type { CatalogCourse } from '@/features/student/courses/student-courses-data'
import { AtsScoreTab } from '@/features/student/helper-ai/AtsScoreTab'
import { ResumeSourceControls } from '@/features/student/helper-ai/ResumeSourceControls'
import type { AtsAnalysisResult } from '@/features/student/helper-ai/resume-evaluator'
import {
  formatGapReportText,
  type HelperAiAnalysisResult,
} from '@/features/student/helper-ai/resume-evaluator'
import type { CatalogCareerRole } from '@/features/student/roles/student-roles-data'
import { useViewMode } from '@/lib/preferences'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/route-registry'
import type { StudentResume } from '@/types/student'

export type HelperAiTab = 'chat' | 'gap-check' | 'suggestions' | 'ats-score'

interface HelperAiWorkspaceProps {
  activeTab: HelperAiTab
  onSwitchTab: (tab: HelperAiTab) => void
  resumes: StudentResume[]
  roles: CatalogCareerRole[]
  goalRoleIds: string[]
  resumeSource: string
  customFileName: string | null
  pendingBinaryFileName: string | null
  resumeText: string
  includeProfileSkills: boolean
  selectedRoleIds: string[]
  liveDetectedSkillCount: number
  hasUnsyncedChanges: boolean
  isAnalyzing: boolean
  snapshotRoles: CatalogCareerRole[]
  analysis: HelperAiAnalysisResult
  focusGapSkill: string
  atsTargetRoleId: string
  atsJobDescription: string
  hasUnsyncedAtsChanges: boolean
  isAnalyzingAts: boolean
  atsSnapshotRole: CatalogCareerRole | null
  atsAnalysis: AtsAnalysisResult
  onSelectResumeSource: (source: string) => void
  onUploadFile: (file: File) => void
  onResumeTextChange: (text: string) => void
  onIncludeProfileSkillsChange: (checked: boolean) => void
  onToggleTargetRole: (roleId: string) => void
  onResetToGoalRoles: () => void
  onRunAnalysis: () => void
  onSelectAtsTargetRole: (roleId: string) => void
  onAtsJobDescriptionChange: (jd: string) => void
  onFillAtsSampleJd: () => void
  onRunAtsAnalysis: () => void
  onFocusGapSkillChange: (skillKey: string) => void
  onSelectGapForSuggestions: (skillKey: string) => void
  onEnroll: (course: CatalogCourse) => void
  onInspectCourse: (course: CatalogCourse) => void
}

export function HelperAiWorkspace({
  activeTab,
  onSwitchTab,
  resumes,
  roles,
  goalRoleIds,
  resumeSource,
  customFileName,
  pendingBinaryFileName,
  resumeText,
  includeProfileSkills,
  selectedRoleIds,
  liveDetectedSkillCount,
  hasUnsyncedChanges,
  isAnalyzing,
  snapshotRoles,
  analysis,
  focusGapSkill,
  atsTargetRoleId,
  atsJobDescription,
  hasUnsyncedAtsChanges,
  isAnalyzingAts,
  atsSnapshotRole,
  atsAnalysis,
  onSelectResumeSource,
  onUploadFile,
  onResumeTextChange,
  onIncludeProfileSkillsChange,
  onToggleTargetRole,
  onResetToGoalRoles,
  onRunAnalysis,
  onSelectAtsTargetRole,
  onAtsJobDescriptionChange,
  onFillAtsSampleJd,
  onRunAtsAnalysis,
  onFocusGapSkillChange,
  onSelectGapForSuggestions,
  onEnroll,
  onInspectCourse,
}: HelperAiWorkspaceProps) {
  const [alertDismissed, setAlertDismissed] = useState(false)
  const [copiedReport, setCopiedReport] = useState(false)
  const [viewMode, setViewMode] = useViewMode('helper-ai-courses', 'grid')

  const focusGapLabels: Record<string, string> = { all: 'All missing skills' }
  for (const gap of analysis.prioritizedGaps) {
    focusGapLabels[gap.skill.toLowerCase()] =
      `${gap.skill} (${gap.priorityCount} ${gap.priorityCount === 1 ? 'role' : 'roles'})`
  }

  const filteredSuggestions =
    focusGapSkill === 'all'
      ? analysis.suggestedCourses
      : analysis.suggestedCourses.filter((entry) =>
          entry.matchedGapSkills.some(
            (skill) => skill.toLowerCase() === focusGapSkill,
          ),
        )

  const goalRoleIdSet = new Set(goalRoleIds)
  const isUsingGoalRoles =
    selectedRoleIds.length === goalRoleIds.length &&
    goalRoleIds.every((id) => selectedRoleIds.includes(id))

  const handleCopyReport = async () => {
    const reportText = formatGapReportText(analysis, snapshotRoles)
    try {
      await navigator.clipboard.writeText(reportText)
      setCopiedReport(true)
      toast.success('Copied skill-gap report to clipboard.')
      setTimeout(() => setCopiedReport(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <div className="flex flex-col gap-4 px-4 lg:px-6 md:gap-6">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (
            value === 'chat' ||
            value === 'gap-check' ||
            value === 'suggestions' ||
            value === 'ats-score'
          ) {
            onSwitchTab(value)
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs pathname={ROUTES.student.helperAi} />

        <TabsContent value="chat">
          <motion.div
            key="helper-chat"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <AiChatPanel variant="page" />
          </motion.div>
        </TabsContent>
        <TabsContent value="gap-check">
          <motion.div
            key="helper-gap-check"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
            className="flex flex-col gap-4 md:gap-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiSparkling2Line className="size-4 text-primary" />
                  Resume Skill-Gap Check
                </CardTitle>
                <CardDescription>
                  Select an uploaded resume or paste text, pick target roles,
                  and compare covered skills against requirements.
                </CardDescription>
                <CardAction>
                  <ActionTooltip label="Browse full career role catalog">
                    <Link
                      to={ROUTES.student.allRoles}
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'sm',
                      })}
                    >
                      All Roles
                    </Link>
                  </ActionTooltip>
                </CardAction>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                <ResumeSourceControls
                  idPrefix="gap"
                  resumes={resumes}
                  resumeSource={resumeSource}
                  customFileName={customFileName}
                  pendingBinaryFileName={pendingBinaryFileName}
                  resumeText={resumeText}
                  textareaLabel="Resume Text / Extracted Skills Preview"
                  textareaMeta={`${liveDetectedSkillCount} skills recognized`}
                  textareaPlaceholder="Paste your resume summary, experience bullets, or comma-separated skills..."
                  textareaRows={4}
                  onSelectResumeSource={onSelectResumeSource}
                  onUploadFile={onUploadFile}
                  onResumeTextChange={onResumeTextChange}
                  rightSlot={
                    <div className="flex items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2">
                      <Checkbox
                        id="helper-include-profile-skills"
                        checked={includeProfileSkills}
                        onCheckedChange={(checked) =>
                          onIncludeProfileSkillsChange(Boolean(checked))
                        }
                      />
                      <Label
                        htmlFor="helper-include-profile-skills"
                        className="cursor-pointer text-xs leading-snug font-normal"
                      >
                        Include verified profile skills
                      </Label>
                    </div>
                  }
                />

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground">
                      Target Career Roles ({selectedRoleIds.length} selected)
                    </span>
                    {!isUsingGoalRoles && goalRoleIds.length > 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={onResetToGoalRoles}
                      >
                        <RiRestartLine />
                        Use Goal Roles
                      </Button>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {roles.map((role) => {
                      const isSelected = selectedRoleIds.includes(role.id)
                      const isGoal = goalRoleIdSet.has(role.id)
                      return (
                        <Button
                          key={role.id}
                          type="button"
                          size="xs"
                          variant={isSelected ? 'default' : 'outline'}
                          onClick={() => onToggleTargetRole(role.id)}
                          className={
                            isSelected
                              ? 'h-auto gap-1 py-1'
                              : 'h-auto gap-1 py-1 text-muted-foreground hover:text-foreground'
                          }
                        >
                          {isSelected ? (
                            <RiCheckLine className="size-3" />
                          ) : null}
                          <span>
                            {role.title}
                            {isGoal ? ' (Goal)' : ''}
                          </span>
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <p className="text-xs text-muted-foreground">
                    {hasUnsyncedChanges
                      ? 'Inputs changed. Run a check to update results and suggestions.'
                      : `Analyzed ${snapshotRoles.length} target ${snapshotRoles.length === 1 ? 'role' : 'roles'}.`}
                  </p>
                  <div className="flex items-center gap-2">
                    <ActionTooltip label="Copy skill-gap report">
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
                      onClick={() => {
                        setAlertDismissed(false)
                        onRunAnalysis()
                      }}
                    >
                      <RiSparkling2Line />
                      {isAnalyzing ? 'Analyzing...' : 'Run Skill-Gap Check'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiFileTextLine className="size-4 text-primary" />
                  Skill-Gap Results
                </CardTitle>
                <CardDescription>
                  {analysis.stats.coveredUnique}/{analysis.stats.totalUnique}{' '}
                  required skills covered ({analysis.stats.scorePercent}%
                  readiness)
                </CardDescription>
                <CardAction>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onSwitchTab('ats-score')}
                    >
                      <RiFileCheckLine />
                      Check ATS Score
                    </Button>
                    {analysis.suggestedCourses.length > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onSwitchTab('suggestions')}
                      >
                        View {analysis.suggestedCourses.length} Course Suggestions
                        <RiArrowRightLine />
                      </Button>
                    ) : null}
                  </div>
                </CardAction>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                {isAnalyzing ? (
                  <div className="flex flex-col gap-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-2.5 w-full" />
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <Skeleton className="h-28 w-full rounded-lg" />
                      <Skeleton className="h-28 w-full rounded-lg" />
                    </div>
                  </div>
                ) : snapshotRoles.length === 0 ? (
                  alertDismissed ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
                      <span>
                        Select one or more target career roles above and run
                        the skill-gap check.
                      </span>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={onResetToGoalRoles}
                      >
                        Load Goal Roles
                      </Button>
                    </div>
                  ) : (
                    <Alert
                      variant="default"
                      onClose={() => setAlertDismissed(true)}
                      closeLabel="Close missing roles notice"
                    >
                      <RiAlertLine />
                      <AlertTitle>No target roles selected</AlertTitle>
                      <AlertDescription className="flex flex-col gap-2">
                        <span>
                          Pick at least one career role above to evaluate
                          missing skills from your resume.
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="xs"
                            onClick={onResetToGoalRoles}
                          >
                            Use Saved Goal Roles
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => setAlertDismissed(true)}
                          >
                            OK
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-lg border bg-muted/20 p-3 text-xs leading-relaxed text-foreground">
                      <span className="font-semibold">Summary: </span>
                      {analysis.actionSummary}
                    </div>

                    <Progress
                      value={analysis.stats.scorePercent}
                      className="gap-2"
                    >
                      <span className="text-xs font-medium text-muted-foreground">
                        Combined Target Role Readiness
                      </span>
                      <span className="ml-auto text-xs font-semibold tabular-nums">
                        {analysis.stats.scorePercent}%
                      </span>
                    </Progress>

                    {analysis.prioritizedGaps.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        <div className="text-xs font-medium text-muted-foreground">
                          Priority Missing Skills (select a skill to open
                          matching course suggestions)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.prioritizedGaps.map((gap) => (
                            <ActionTooltip
                              key={gap.skill}
                              label={`Required by: ${gap.roleTitles.join(', ')}`}
                            >
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  onSelectGapForSuggestions(
                                    gap.skill.toLowerCase(),
                                  )
                                }
                                className="h-auto gap-1 border-primary/35 bg-primary/5 py-1 text-foreground hover:bg-primary/15"
                              >
                                <span>{gap.skill}</span>
                                <span className="text-[11px] opacity-80">
                                  ({gap.priorityCount})
                                </span>
                              </Button>
                            </ActionTooltip>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <Separator />

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {analysis.stats.perRole.map(
                        ({ role, complied, left, percent }) => (
                          <div
                            key={role.id}
                            className="flex flex-col gap-2 rounded-lg border p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium">
                                {role.title}
                              </span>
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {complied.length} covered · {left.length} left (
                                {percent}%)
                              </span>
                            </div>
                            <Progress value={percent} className="h-1.5" />
                            <div className="flex flex-col gap-1 pt-0.5 text-xs">
                              <p className="text-muted-foreground">
                                <span className="font-medium text-foreground">
                                  Covered:{' '}
                                </span>
                                {complied.join(', ') || 'None yet'}
                              </p>
                              <p className="text-muted-foreground">
                                <span className="font-medium text-foreground">
                                  Missing:{' '}
                                </span>
                                {left.join(', ') || 'None'}
                              </p>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="suggestions">
          <motion.div
            key="helper-suggestions"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <RiBookOpenLine className="size-4 text-primary" />
                      AI Course Suggestions ({filteredSuggestions.length})
                    </CardTitle>
                    <CardDescription>
                      Ranked courses covering {analysis.prioritizedGaps.length}{' '}
                      missing{' '}
                      {analysis.prioritizedGaps.length === 1
                        ? 'skill'
                        : 'skills'}{' '}
                      across {snapshotRoles.length} target{' '}
                      {snapshotRoles.length === 1 ? 'role' : 'roles'}
                    </CardDescription>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {analysis.prioritizedGaps.length > 0 ? (
                      <Select
                        value={focusGapSkill}
                        onValueChange={(value) =>
                          onFocusGapSkillChange(value ?? 'all')
                        }
                      >
                        <SelectTrigger
                          className="w-full sm:w-52"
                          aria-label="Filter suggestions by missing skill"
                        >
                          <SelectValue>
                            {(value: string | null) =>
                              focusGapLabels[value ?? 'all'] ??
                              'All missing skills'
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Filter by Missing Skill</SelectLabel>
                            <SelectItem value="all">
                              All missing skills
                            </SelectItem>
                            {analysis.prioritizedGaps.map((gap) => (
                              <SelectItem
                                key={gap.skill}
                                value={gap.skill.toLowerCase()}
                              >
                                {gap.skill} ({gap.priorityCount})
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    ) : null}

                    <ViewModeToggle
                      value={viewMode}
                      onChange={setViewMode}
                      ariaLabel="Switch AI course suggestions layout"
                    />

                    <ActionTooltip label="Adjust resume or target roles">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onSwitchTab('gap-check')}
                      >
                        Skill-Gap Check
                      </Button>
                    </ActionTooltip>

                    <ActionTooltip label="Explore full course catalog">
                      <Link
                        to={`${ROUTES.student.courses}?tab=all`}
                        className={buttonVariants({
                          variant: 'ghost',
                          size: 'sm',
                        })}
                      >
                        All Courses
                      </Link>
                    </ActionTooltip>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {filteredSuggestions.length === 0 ? (
                  <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-muted-foreground">
                      {analysis.prioritizedGaps.length === 0
                        ? 'No missing role skills remain for your active selection.'
                        : 'No additional unenrolled catalog courses match the selected gap filter.'}
                    </p>
                    <div className="flex items-center gap-2">
                      {focusGapSkill !== 'all' ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onFocusGapSkillChange('all')}
                        >
                          Show All Gaps
                        </Button>
                      ) : null}
                      <Link
                        to={`${ROUTES.student.courses}?tab=all`}
                        className={buttonVariants({ size: 'xs' })}
                      >
                        Browse Full Catalog
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'
                        : 'flex flex-col gap-2.5'
                    }
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredSuggestions.map(
                        ({ course, matchedGapSkills }) => (
                          <InteractiveCardFrame
                            key={course.id}
                            className={
                              viewMode === 'grid'
                                ? 'flex flex-col justify-between gap-3 rounded-lg border bg-card p-3.5'
                                : 'flex flex-col gap-3 rounded-lg border bg-card p-3.5 md:flex-row md:items-center md:justify-between'
                            }
                          >
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                              <div className="flex items-center justify-between gap-2 text-xs md:justify-start">
                                <span className="text-muted-foreground">
                                  {course.level}
                                </span>
                                <span className="font-medium text-primary">
                                  Closes {matchedGapSkills.length}{' '}
                                  {matchedGapSkills.length === 1
                                    ? 'gap'
                                    : 'gaps'}
                                </span>
                              </div>

                              <div>
                                <h3 className="text-sm leading-snug font-semibold">
                                  {course.name}
                                </h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {course.providerName}
                                </p>
                              </div>

                              <p className="text-xs text-muted-foreground">
                                <span className="font-medium text-foreground">
                                  Closes gap skills:{' '}
                                </span>
                                {matchedGapSkills.join(', ')}
                              </p>

                              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                {course.description}
                              </p>
                            </div>

                            <div
                              className={
                                viewMode === 'grid'
                                  ? 'flex flex-col gap-2.5 border-t pt-2.5'
                                  : 'flex shrink-0 flex-col gap-2 md:items-end'
                              }
                            >
                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                                <span className="flex items-center gap-1 font-medium text-foreground">
                                  <RiStarFill className="size-3.5 text-amber-500" />
                                  {course.avgRating.toFixed(1)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <RiUserFollowLine className="size-3.5" />
                                  {course.enrolledCount.toLocaleString()}
                                </span>
                                <span className="flex items-center gap-1">
                                  <RiTimeLine className="size-3.5" />
                                  {course.durationDays}d
                                </span>
                                <span className="flex items-center gap-1">
                                  <RiPlayCircleLine className="size-3.5" />
                                  {course.videosCount} videos
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  type="button"
                                  size="xs"
                                  variant="outline"
                                  className={
                                    viewMode === 'grid' ? 'flex-1' : undefined
                                  }
                                  onClick={() => onInspectCourse(course)}
                                >
                                  Details
                                </Button>
                                <Button
                                  type="button"
                                  size="xs"
                                  className={
                                    viewMode === 'grid' ? 'flex-1' : undefined
                                  }
                                  onClick={() => onEnroll(course)}
                                >
                                  <RiAddLine />
                                  Enroll
                                </Button>
                              </div>
                            </div>
                          </InteractiveCardFrame>
                        ),
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
        <TabsContent value="ats-score">
          <AtsScoreTab
            resumes={resumes}
            roles={roles}
            resumeSource={resumeSource}
            customFileName={customFileName}
            pendingBinaryFileName={pendingBinaryFileName}
            resumeText={resumeText}
            targetRoleId={atsTargetRoleId}
            jobDescription={atsJobDescription}
            hasUnsyncedChanges={hasUnsyncedAtsChanges}
            isAnalyzing={isAnalyzingAts}
            snapshotTargetRole={atsSnapshotRole}
            analysis={atsAnalysis}
            onSelectResumeSource={onSelectResumeSource}
            onUploadFile={onUploadFile}
            onResumeTextChange={onResumeTextChange}
            onSelectTargetRole={onSelectAtsTargetRole}
            onJobDescriptionChange={onAtsJobDescriptionChange}
            onFillSampleJd={onFillAtsSampleJd}
            onRunAtsAnalysis={onRunAtsAnalysis}
            onOpenSkillGapTab={() => onSwitchTab('gap-check')}
            onOpenSuggestionsTab={() => onSwitchTab('suggestions')}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
