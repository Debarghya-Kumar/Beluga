import { useState } from 'react'
import {
  RiBuildingLine,
  RiFeedbackLine,
  RiGraduationCapLine,
  RiSendPlaneFill,
  RiStarFill,
  RiStarLine,
} from '@remixicon/react'
import { cn } from 'cn'
import { toast } from 'sonner'

import { AnimatedSection } from '@/components/shared/MotionPrimitives'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_RATING_LABELS,
  type FeedbackAuthorRole,
  type FeedbackCategory,
} from '@/features/feedback/feedback-data'

interface FeedbackComposerCardProps {
  activeRole: FeedbackAuthorRole
  authorName: string
  roleLabel: string
  onSubmitFeedback: (payload: {
    category: FeedbackCategory
    targetContext: string
    rating: number
    subject: string
    message: string
  }) => void
}

export function FeedbackComposerCard({
  activeRole,
  authorName,
  roleLabel,
  onSubmitFeedback,
}: FeedbackComposerCardProps) {
  const [category, setCategory] = useState<FeedbackCategory>('Platform & UI')
  const [targetContext, setTargetContext] = useState('')
  const [rating, setRating] = useState<number>(5)
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  const effectiveRating = hoveredRating ?? rating

  const handleReset = () => {
    setCategory('Platform & UI')
    setTargetContext('')
    setRating(5)
    setSubject('')
    setMessage('')
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const cleanSubject = subject.trim()
    const cleanMessage = message.trim()

    if (!cleanSubject || !cleanMessage) {
      toast.error('Please provide both a subject and feedback message.')
      return
    }

    onSubmitFeedback({
      category,
      targetContext: targetContext.trim() || 'General Platform',
      rating,
      subject: cleanSubject,
      message: cleanMessage,
    })
    handleReset()
  }

  return (
    <AnimatedSection>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <RiFeedbackLine className="size-4 text-primary" />
              Share Feedback
            </CardTitle>
            <Badge variant="outline" className="gap-1.5 font-normal">
              {activeRole === 'provider' ? (
                <RiBuildingLine className="size-3 text-primary" />
              ) : (
                <RiGraduationCapLine className="size-3 text-primary" />
              )}
              <span>{roleLabel}</span>
            </Badge>
          </div>
          <CardDescription>
            Posting as <span className="font-medium text-foreground">{authorName}</span>.
            Tell us what works well or what we should improve.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label>Overall Rating</Label>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {effectiveRating}/5 · {FEEDBACK_RATING_LABELS[effectiveRating]}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Overall rating"
                className="flex items-center gap-1"
                onMouseLeave={() => setHoveredRating(null)}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= effectiveRating
                  return (
                    <Button
                      key={star}
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`Rate ${star} out of 5 stars`}
                      onMouseEnter={() => setHoveredRating(star)}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-105 hover:bg-transparent"
                    >
                      {isFilled ? (
                        <RiStarFill className="size-5 text-amber-500" />
                      ) : (
                        <RiStarLine className="size-5 text-muted-foreground/60" />
                      )}
                    </Button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feedback-category">Category</Label>
              <Select
                value={category}
                onValueChange={(value) => {
                  if (value) setCategory(value as FeedbackCategory)
                }}
              >
                <SelectTrigger id="feedback-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FEEDBACK_CATEGORIES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feedback-target">
                Related Feature or Course (optional)
              </Label>
              <Input
                id="feedback-target"
                value={targetContext}
                onChange={(event) => setTargetContext(event.target.value)}
                placeholder={
                  activeRole === 'provider'
                    ? 'e.g. Courses Inspector, Trainers, Calendar Sidebar'
                    : 'e.g. Helper AI, ATS Score, Courses Catalog'
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feedback-subject">Subject</Label>
              <Input
                id="feedback-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Brief summary of your feedback"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="feedback-message">Details</Label>
              <Textarea
                id="feedback-message"
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={
                  activeRole === 'provider'
                    ? 'Describe workflow suggestions, course publishing feedback, or bug details...'
                    : 'Describe course suggestions, study tools, bug reports, or improvements...'
                }
                className={cn('min-h-24 resize-y')}
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={handleReset}>
                Clear
              </Button>
              <Button type="submit">
                <RiSendPlaneFill />
                <span>Submit Feedback</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AnimatedSection>
  )
}
