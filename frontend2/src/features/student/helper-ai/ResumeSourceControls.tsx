import { useRef, type ReactNode } from 'react'
import { RiUploadCloud2Line } from '@remixicon/react'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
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
import { Textarea } from '@/components/ui/textarea'
import type { StudentResume } from '@/types/student'

interface ResumeSourceControlsProps {
  idPrefix: string
  resumes: StudentResume[]
  resumeSource: string
  customFileName: string | null
  pendingBinaryFileName: string | null
  resumeText: string
  rightSlot?: ReactNode
  textareaLabel: string
  textareaMeta: string
  textareaPlaceholder: string
  textareaRows?: number
  onSelectResumeSource: (source: string) => void
  onUploadFile: (file: File) => void
  onResumeTextChange: (text: string) => void
}

export function ResumeSourceControls({
  idPrefix,
  resumes,
  resumeSource,
  customFileName,
  pendingBinaryFileName,
  resumeText,
  rightSlot,
  textareaLabel,
  textareaMeta,
  textareaPlaceholder,
  textareaRows = 4,
  onSelectResumeSource,
  onUploadFile,
  onResumeTextChange,
}: ResumeSourceControlsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const resumeLabelMap: Record<string, string> = {
    custom: customFileName
      ? `Uploaded: ${customFileName}`
      : 'Custom resume text',
  }
  for (const resume of resumes) {
    resumeLabelMap[resume.id] = `${resume.label} (${resume.fileName})`
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) {
      onUploadFile(file)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
        <div className="flex flex-col gap-1.5 md:col-span-5">
          <Label htmlFor={`${idPrefix}-resume-select`}>Resume Source</Label>
          <Select
            value={resumeSource}
            onValueChange={(value) => {
              if (value) onSelectResumeSource(value)
            }}
          >
            <SelectTrigger
              id={`${idPrefix}-resume-select`}
              className="w-full"
              aria-label="Select resume to scan"
            >
              <SelectValue>
                {(value: string | null) =>
                  resumeLabelMap[value ?? 'custom'] ?? 'Custom resume text'
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Saved Resumes</SelectLabel>
                {resumes.map((resume) => (
                  <SelectItem key={resume.id} value={resume.id}>
                    {resume.label} ({resume.fileName})
                  </SelectItem>
                ))}
                <SelectItem value="custom">
                  {customFileName
                    ? `Uploaded: ${customFileName}`
                    : 'Custom pasted or uploaded resume'}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 md:col-span-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.pdf,.docx"
            onChange={handleFileChange}
            className="hidden"
          />
          <ActionTooltip label="Load a plain-text resume (.txt, .md) or attach a file">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <RiUploadCloud2Line />
              Upload File
            </Button>
          </ActionTooltip>
        </div>

        {rightSlot ? <div className="md:col-span-4">{rightSlot}</div> : null}
      </div>

      {pendingBinaryFileName ? (
        <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          Selected "{pendingBinaryFileName}". Browser scans inspect plain text,
          so paste your resume sections below before running the check.
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`${idPrefix}-resume-text`}>{textareaLabel}</Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {textareaMeta}
          </span>
        </div>
        <Textarea
          id={`${idPrefix}-resume-text`}
          rows={textareaRows}
          value={resumeText}
          onChange={(event) => onResumeTextChange(event.target.value)}
          placeholder={textareaPlaceholder}
          className="text-xs leading-relaxed"
        />
      </div>
    </div>
  )
}
