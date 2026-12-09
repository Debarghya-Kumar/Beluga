import { useState } from 'react'
import {
  RiAddLine,
  RiCodeSSlashLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiFilePdf2Line,
  RiFolderLine,
  RiUploadCloud2Line,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Button } from '@/components/ui/button'
import { useViewMode } from '@/hooks/useViewMode'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { StudentProject, StudentResume } from '@/types/student'
import { isSafeHttpUrl } from './student-skill-utils'

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ALLOWED_RESUME_EXT = /\.(pdf|docx|txt)$/i

interface PortfolioSectionProps {
  projects: StudentProject[]
  resumes: StudentResume[]
  onAddProject: (project: Omit<StudentProject, 'id'>) => void
  onAddResume: (resume: Omit<StudentResume, 'id' | 'uploadedAt'>) => void
  onSetPrimaryResume: (resumeId: string) => void
  onRemoveResume: (resumeId: string) => void
  view?: 'all' | 'projects' | 'resumes'
}

export function PortfolioSection({
  projects,
  resumes,
  onAddProject,
  onAddResume,
  onSetPrimaryResume,
  onRemoveResume,
  view = 'all',
}: PortfolioSectionProps) {
  const [projectOpen, setProjectOpen] = useState(false)
  const [projTitle, setProjTitle] = useState('')
  const [projDesc, setProjDesc] = useState('')
  const [projRepo, setProjRepo] = useState('')
  const [projSkills, setProjSkills] = useState('')

  const [resumeOpen, setResumeOpen] = useState(false)
  const [resLabel, setResLabel] = useState('')
  const [resRole, setResRole] = useState('')
  const [resFile, setResFile] = useState<File | null>(null)
  const [pendingRemoveResume, setPendingRemoveResume] =
    useState<StudentResume | null>(null)
  const [projectsViewMode, setProjectsViewMode] = useViewMode(
    'dashboard-projects',
    'grid',
  )
  const [resumesViewMode, setResumesViewMode] = useViewMode(
    'dashboard-resumes',
    'list',
  )

  const handleProjectSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!projTitle.trim() || !projRepo.trim()) return
    if (!isSafeHttpUrl(projRepo.trim())) {
      toast.error('Repository URL must start with https:// or http://')
      return
    }
    const skills = projSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    onAddProject({
      title: projTitle.trim(),
      description: projDesc.trim() || 'Student portfolio project.',
      repoUrl: projRepo.trim(),
      skills,
    })
    setProjTitle('')
    setProjDesc('')
    setProjRepo('')
    setProjSkills('')
    setProjectOpen(false)
  }

  const handleResumeSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!resLabel.trim() || !resFile) return
    if (!ALLOWED_RESUME_EXT.test(resFile.name)) {
      toast.error('Resume must be a PDF, DOCX, or TXT file.')
      return
    }
    if (resFile.size > MAX_RESUME_BYTES) {
      toast.error('Resume file must be 5 MB or smaller.')
      return
    }
    onAddResume({
      label: resLabel.trim(),
      fileName: resFile.name,
      targetRole: resRole.trim() || 'General',
      isPrimary: resumes.length === 0,
    })
    setResLabel('')
    setResRole('')
    setResFile(null)
    setResumeOpen(false)
  }

  const projectsCard = (
    <Card>
      <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiFolderLine className="size-4 text-primary" />
            Projects
          </CardTitle>
          <CardDescription>
            Attached repositories and projects built during courses
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <ViewModeToggle
              value={projectsViewMode}
              onChange={setProjectsViewMode}
              ariaLabel="Switch projects layout"
            />
            <Dialog open={projectOpen} onOpenChange={setProjectOpen}>
              <DialogTrigger
                render={
                  <Button size="sm">
                    <RiAddLine />
                    Add Project
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md">
                <form
                  onSubmit={handleProjectSubmit}
                  className="flex flex-col gap-4"
                >
                  <DialogHeader>
                    <DialogTitle>Add New Project</DialogTitle>
                    <DialogDescription>
                      Attach a GitHub repository or live project to your
                      dashboard.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="proj-title">Project Title</Label>
                      <Input
                        id="proj-title"
                        value={projTitle}
                        onChange={(e) => setProjTitle(e.target.value)}
                        placeholder="Real-Time Telemetry API"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="proj-repo">Repository URL</Label>
                      <Input
                        id="proj-repo"
                        type="url"
                        value={projRepo}
                        onChange={(e) => setProjRepo(e.target.value)}
                        placeholder="https://github.com/username/repo"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="proj-skills">
                        Skills (comma separated)
                      </Label>
                      <Input
                        id="proj-skills"
                        value={projSkills}
                        onChange={(e) => setProjSkills(e.target.value)}
                        placeholder="React, TypeScript, Spring Boot"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="proj-desc">Description</Label>
                      <Textarea
                        id="proj-desc"
                        value={projDesc}
                        onChange={(e) => setProjDesc(e.target.value)}
                        placeholder="Short summary of what you built..."
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setProjectOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Attach Project</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>
        <CardContent
          className={
            resumesViewMode === 'grid' && resumes.length > 0
              ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
              : 'flex flex-col gap-3'
          }
        >
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-2 rounded-lg border p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 font-medium">
                  <RiCodeSSlashLine className="size-4 text-muted-foreground" />
                  {project.title}
                </div>
                <ActionTooltip label={`Open repository for ${project.title}`}>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.title}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <RiExternalLinkLine className="size-4" />
                  </a>
                </ActionTooltip>
              </div>
              <p className="text-xs text-muted-foreground">
                {project.description}
              </p>
              {project.skills.length > 0 ? (
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Skills: </span>
                  {project.skills.join(', ')}
                </p>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
  )

  const resumesCard = (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiFilePdf2Line className="size-4 text-primary" />
            Resumes
          </CardTitle>
          <CardDescription>
            Store multiple tailored resumes for Helper AI skill-gap checks
          </CardDescription>
          <CardAction className="flex items-center gap-2">
            <ViewModeToggle
              value={resumesViewMode}
              onChange={setResumesViewMode}
              ariaLabel="Switch resumes layout"
            />
            <Dialog open={resumeOpen} onOpenChange={setResumeOpen}>
              <DialogTrigger
                render={
                  <Button size="sm">
                    <RiUploadCloud2Line />
                    Add Resume
                  </Button>
                }
              />
              <DialogContent className="sm:max-w-md">
                <form
                  onSubmit={handleResumeSubmit}
                  className="flex flex-col gap-4"
                >
                  <DialogHeader>
                    <DialogTitle>Upload New Resume</DialogTitle>
                    <DialogDescription>
                      Upload a PDF, DOCX, or TXT resume (max 5 MB).
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="res-label">Resume Title</Label>
                      <Input
                        id="res-label"
                        value={resLabel}
                        onChange={(e) => setResLabel(e.target.value)}
                        placeholder="Cloud & DevOps Resume"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="res-role">Target Role</Label>
                      <Input
                        id="res-role"
                        value={resRole}
                        onChange={(e) => setResRole(e.target.value)}
                        placeholder="Backend Developer"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="res-file">Resume File</Label>
                      <Input
                        id="res-file"
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={(e) =>
                          setResFile(e.target.files?.[0] ?? null)
                        }
                        required
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setResumeOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">Upload Resume</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardAction>
        </CardHeader>
        <CardContent
          className={
            resumesViewMode === 'grid' && resumes.length > 0
              ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
              : 'flex flex-col gap-3'
          }
        >
          {resumes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No resumes uploaded yet.
            </p>
          ) : (
            resumes.map((resume) => (
              <div
                key={resume.id}
                className="flex items-start justify-between gap-2 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate font-medium">{resume.label}</span>
                    {resume.isPrimary ? (
                      <span className="text-xs font-medium text-primary">
                        Primary
                      </span>
                    ) : null}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {resume.fileName} · {resume.targetRole} ·{' '}
                    {resume.uploadedAt}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {!resume.isPrimary ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onSetPrimaryResume(resume.id)}
                    >
                      Set Primary
                    </Button>
                  ) : null}
                  <ActionTooltip label={`Remove ${resume.label}`}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${resume.label}`}
                      onClick={() => setPendingRemoveResume(resume)}
                    >
                      <RiDeleteBinLine className="size-4 text-muted-foreground" />
                    </Button>
                  </ActionTooltip>
                </div>
              </div>
            ))
          )}
        </CardContent>

        <Dialog
          open={Boolean(pendingRemoveResume)}
          onOpenChange={(open) => {
            if (!open) setPendingRemoveResume(null)
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Remove resume?</DialogTitle>
              <DialogDescription>
                {pendingRemoveResume
                  ? `"${pendingRemoveResume.label}" will be removed from your saved resumes.`
                  : 'This resume will be removed from your portfolio.'}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPendingRemoveResume(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (!pendingRemoveResume) return
                  onRemoveResume(pendingRemoveResume.id)
                  setPendingRemoveResume(null)
                }}
              >
                Remove Resume
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Card>
  )

  if (view === 'projects') return projectsCard
  if (view === 'resumes') return resumesCard

  return (
    <div className="grid grid-cols-1 gap-4 @3xl/main:grid-cols-2">
      {projectsCard}
      {resumesCard}
    </div>
  )
}
