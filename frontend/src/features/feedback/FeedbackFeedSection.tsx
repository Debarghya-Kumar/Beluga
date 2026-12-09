import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBuildingLine,
  RiChat3Line,
  RiDeleteBinLine,
  RiGraduationCapLine,
  RiSearchLine,
  RiStarFill,
  RiThumbUpFill,
  RiThumbUpLine,
} from '@remixicon/react'
import { cn } from 'cn'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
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
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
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
  FEEDBACK_STATUS_OPTIONS,
  isFeedbackOwnedByRole,
  type FeedbackAuthorRole,
  type FeedbackCategory,
  type FeedbackEntry,
  type FeedbackStatus,
  type FeedbackTabValue,
} from '@/features/feedback/feedback-data'
import { getInitials } from '@/lib/utils'
import type { DashboardRoleKey } from '@/routes/route-registry'

type SortOption = 'recent' | 'helpful' | 'rating'

const SORT_LABELS: Record<SortOption, string> = {
  recent: 'Most Recent',
  helpful: 'Most Helpful',
  rating: 'Highest Rated',
}

const CATEGORY_FILTER_LABELS: Record<string, string> = {
  all: 'All Categories',
  ...Object.fromEntries(FEEDBACK_CATEGORIES.map((category) => [category, category])),
}

const STATUS_FILTER_LABELS: Record<string, string> = {
  all: 'All Statuses',
  ...Object.fromEntries(FEEDBACK_STATUS_OPTIONS.map((status) => [status, status])),
}

const STATUS_BADGE_VARIANTS: Record<
  FeedbackStatus,
  'default' | 'secondary' | 'outline'
> = {
  Resolved: 'default',
  Planned: 'secondary',
  'Under Review': 'secondary',
  Submitted: 'outline',
}

interface FeedbackFeedSectionProps {
  roleKey: DashboardRoleKey
  items: FeedbackEntry[]
  activeTab: FeedbackTabValue
  activeRole: FeedbackAuthorRole
  authorName: string
  ownOnly?: boolean
  onToggleUpvote: (id: string) => void
  onDeleteItem: (id: string) => void
  onUpdateStatus?: (id: string, status: FeedbackStatus) => void
  onSaveAdminNote?: (id: string, note: string) => void
}

export function FeedbackFeedSection({
  roleKey,
  items,
  activeTab,
  activeRole,
  authorName,
  ownOnly = false,
  onToggleUpvote,
  onDeleteItem,
  onUpdateStatus,
  onSaveAdminNote,
}: FeedbackFeedSectionProps) {
  const isAdmin = roleKey === 'admin'
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [pendingDeleteItem, setPendingDeleteItem] =
    useState<FeedbackEntry | null>(null)

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = items.filter((item) => {
      if (ownOnly && !isFeedbackOwnedByRole(item, activeRole, authorName)) {
        return false
      }
      if (!ownOnly) {
        if (activeTab === 'students' && item.authorRole !== 'student') {
          return false
        }
        if (activeTab === 'providers' && item.authorRole !== 'provider') {
          return false
        }
        if (
          activeTab === 'mine' &&
          !isFeedbackOwnedByRole(item, activeRole, authorName)
        ) {
          return false
        }
        if (
          activeTab === 'pending' &&
          item.status !== 'Submitted' &&
          item.status !== 'Under Review'
        ) {
          return false
        }
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false
      }
      if (isAdmin && statusFilter !== 'all' && item.status !== statusFilter) {
        return false
      }
      if (!query) return true
      return (
        item.subject.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query) ||
        item.authorName.toLowerCase().includes(query) ||
        item.targetContext.toLowerCase().includes(query)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'helpful') {
        return b.upvotes - a.upvotes
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating
      }
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [
    activeRole,
    activeTab,
    authorName,
    categoryFilter,
    isAdmin,
    items,
    ownOnly,
    searchQuery,
    sortBy,
    statusFilter,
  ])

  const heading = ownOnly
    ? 'Your Submissions to Admin'
    : activeTab === 'students'
      ? 'Student Feedback'
      : activeTab === 'providers'
        ? 'Course Provider Feedback'
        : activeTab === 'mine'
          ? 'Your Submitted Feedback'
          : activeTab === 'pending'
            ? 'Feedback Needing Review'
            : isAdmin
              ? 'All Feedback Submissions'
              : 'All Student & Provider Feedback'

  const startNoteEdit = (item: FeedbackEntry) => {
    setEditingNoteId(item.id)
    setNoteDraft(item.adminNote ?? '')
  }

  const commitNoteEdit = (id: string) => {
    onSaveAdminNote?.(id, noteDraft.trim())
    setEditingNoteId(null)
    setNoteDraft('')
  }

  const studentFeedbackCount = useMemo(
    () => items.filter((item) => item.authorRole === 'student').length,
    [items],
  )
  const providerFeedbackCount = useMemo(
    () => items.filter((item) => item.authorRole === 'provider').length,
    [items],
  )
  const pendingReviewCount = useMemo(
    () =>
      items.filter(
        (item) => item.status === 'Submitted' || item.status === 'Under Review',
      ).length,
    [items],
  )
  const myFeedbackEntries = useMemo(
    () =>
      items.filter((item) =>
        isFeedbackOwnedByRole(item, activeRole, authorName),
      ),
    [activeRole, authorName, items],
  )
  const myResolvedCount = useMemo(
    () => myFeedbackEntries.filter((item) => item.status === 'Resolved').length,
    [myFeedbackEntries],
  )

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{heading}</CardTitle>
              <Badge variant="secondary" className="tabular-nums">
                {visibleItems.length} shown
              </Badge>
            </div>
            <CardDescription className="mt-1">
              {ownOnly
                ? 'Track responses from platform admins on your submitted feedback.'
                : 'Filter and review feedback across students and course providers.'}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ownOnly ? (
              <>
                <Badge variant="outline" className="tabular-nums">
                  Submissions {myFeedbackEntries.length}
                </Badge>
                <Badge
                  variant={myResolvedCount > 0 ? 'secondary' : 'outline'}
                  className="tabular-nums"
                >
                  Resolved {myResolvedCount}
                </Badge>
              </>
            ) : (
              <>
                <Badge variant="outline" className="tabular-nums">
                  All {items.length}
                </Badge>
                <Badge variant="outline" className="tabular-nums">
                  Students {studentFeedbackCount}
                </Badge>
                <Badge variant="outline" className="tabular-nums">
                  Providers {providerFeedbackCount}
                </Badge>
                {isAdmin ? (
                  <Badge
                    variant={pendingReviewCount > 0 ? 'secondary' : 'outline'}
                    className="tabular-nums"
                  >
                    Pending {pendingReviewCount}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="tabular-nums">
                    Mine {myFeedbackEntries.length}
                  </Badge>
                )}
              </>
            )}
          </div>
        </div>

        <div
          className={cn(
            'grid grid-cols-1 gap-2',
            isAdmin
              ? 'sm:grid-cols-[1fr_160px_150px_140px]'
              : 'sm:grid-cols-[1fr_170px_140px]',
          )}
        >
          <div className="relative">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search feedback, topics, or authors..."
              aria-label="Search feedback"
              className="pl-8"
            />
          </div>

          <Select
            value={categoryFilter}
            onValueChange={(value) => {
              if (value) setCategoryFilter(value)
            }}
          >
            <SelectTrigger aria-label="Filter by category" className="w-full">
              <SelectValue>
                {(value: string | null) =>
                  CATEGORY_FILTER_LABELS[value ?? 'all'] ?? 'All Categories'
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {FEEDBACK_CATEGORIES.map((category: FeedbackCategory) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isAdmin ? (
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value) setStatusFilter(value)
              }}
            >
              <SelectTrigger aria-label="Filter by status" className="w-full">
                <SelectValue>
                  {(value: string | null) =>
                    STATUS_FILTER_LABELS[value ?? 'all'] ?? 'All Statuses'
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {FEEDBACK_STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}

          <Select
            value={sortBy}
            onValueChange={(value) => {
              if (value) setSortBy(value as SortOption)
            }}
          >
            <SelectTrigger aria-label="Sort feedback" className="w-full">
              <SelectValue>
                {(value: string | null) =>
                  SORT_LABELS[(value as SortOption) ?? 'recent'] ??
                  SORT_LABELS.recent
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most Recent</SelectItem>
              <SelectItem value="helpful">Most Helpful</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No matching feedback found</p>
            <p className="text-xs text-muted-foreground">
              {ownOnly
                ? 'Submit feedback on the left to send suggestions directly to platform admins.'
                : 'Try adjusting your filters or submit new feedback.'}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item) => {
              const isOwn =
                !isAdmin &&
                isFeedbackOwnedByRole(item, activeRole, authorName)
              const hasUpvoted = item.upvotedByRoles.includes(activeRole)
              const isEditingNote = editingNoteId === item.id

              return (
                <InteractiveCardFrame
                  key={item.id}
                  className="flex flex-col gap-3 rounded-lg border bg-card p-3.5 text-card-foreground"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-xs">
                          {getInitials(item.authorName, 'FB')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {item.authorName}
                          </span>
                          <Badge
                            variant="outline"
                            className="h-4.5 gap-1 px-1.5 text-[10px] font-normal"
                          >
                            {item.authorRole === 'provider' ? (
                              <RiBuildingLine className="size-2.5 text-primary" />
                            ) : (
                              <RiGraduationCapLine className="size-2.5 text-primary" />
                            )}
                            <span>
                              {item.authorRole === 'provider'
                                ? 'Course Provider'
                                : 'Student'}
                            </span>
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="h-4.5 px-1.5 text-[10px] font-normal"
                          >
                            {item.category}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          Area: {item.targetContext} · {item.createdAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-1.5 py-0.5 text-xs font-semibold tabular-nums">
                        <RiStarFill className="size-3 text-amber-500" />
                        {item.rating.toFixed(1)}
                      </span>
                      {isAdmin && onUpdateStatus ? (
                        <Select
                          value={item.status}
                          onValueChange={(value) => {
                            if (value) {
                              onUpdateStatus(item.id, value as FeedbackStatus)
                            }
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            aria-label={`Review status for ${item.subject}`}
                            className="h-6.5 w-32 text-[11px]"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FEEDBACK_STATUS_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge
                          variant={STATUS_BADGE_VARIANTS[item.status]}
                          className="text-[10px]"
                        >
                          {item.status}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold leading-snug">
                      {item.subject}
                    </h3>
                    <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                  </div>

                  {item.adminNote && !isEditingNote ? (
                    <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          Admin Review Note
                        </span>
                        {item.reviewedAt ? (
                          <span className="text-[10px] text-muted-foreground">
                            Reviewed {item.reviewedAt}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-muted-foreground">
                        {item.adminNote}
                      </p>
                    </div>
                  ) : null}

                  {isAdmin && isEditingNote ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault()
                        commitNoteEdit(item.id)
                      }}
                      className="flex flex-col gap-2 rounded-md border bg-muted/20 p-2.5"
                    >
                      <Textarea
                        rows={2}
                        value={noteDraft}
                        onChange={(event) => setNoteDraft(event.target.value)}
                        placeholder="Add moderation review note or action update..."
                        aria-label="Admin review note"
                        className="min-h-14 text-xs"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => setEditingNoteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="xs">
                          Save Review Note
                        </Button>
                      </div>
                    </form>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 border-t pt-2.5">
                    {isAdmin ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                        <RiThumbUpLine className="size-3.5" />
                        <span>{item.upvotes} helpful votes</span>
                      </span>
                    ) : (
                      <ActionTooltip
                        label={
                          hasUpvoted ? 'Remove helpful vote' : 'Mark as helpful'
                        }
                      >
                        <Button
                          type="button"
                          variant={hasUpvoted ? 'secondary' : 'outline'}
                          size="xs"
                          aria-pressed={hasUpvoted}
                          onClick={() => onToggleUpvote(item.id)}
                          className={cn(
                            'gap-1.5 tabular-nums',
                            hasUpvoted && 'border-primary/40 text-primary',
                          )}
                        >
                          {hasUpvoted ? (
                            <RiThumbUpFill className="size-3.5" />
                          ) : (
                            <RiThumbUpLine className="size-3.5" />
                          )}
                          <span>Helpful ({item.upvotes})</span>
                        </Button>
                      </ActionTooltip>
                    )}

                    <div className="flex items-center gap-1.5">
                      {isAdmin && onSaveAdminNote ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => startNoteEdit(item)}
                        >
                          <RiChat3Line className="size-3.5" />
                          <span>
                            {item.adminNote ? 'Edit Note' : 'Add Review Note'}
                          </span>
                        </Button>
                      ) : null}

                      {isOwn ? (
                        <ActionTooltip label="Withdraw your feedback">
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => setPendingDeleteItem(item)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <RiDeleteBinLine className="size-3.5" />
                            <span>Remove</span>
                          </Button>
                        </ActionTooltip>
                      ) : null}
                    </div>
                  </div>
                </InteractiveCardFrame>
              )
            })}
          </AnimatePresence>
        )}
      </CardContent>

      <Dialog
        open={Boolean(pendingDeleteItem)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteItem(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove feedback entry?</DialogTitle>
            <DialogDescription>
              {pendingDeleteItem
                ? `"${pendingDeleteItem.subject}" will be permanently removed from the feedback feed.`
                : 'This feedback entry will be removed from the feed.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteItem(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (!pendingDeleteItem) return
                onDeleteItem(pendingDeleteItem.id)
                setPendingDeleteItem(null)
              }}
            >
              Remove Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
