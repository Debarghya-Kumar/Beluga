import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  RiBuildingLine,
  RiCloseLine,
  RiEyeLine,
  RiForbidLine,
  RiGraduationCapLine,
  RiRestartLine,
  RiSearchLine,
  RiShieldCheckLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { InteractiveCardFrame } from '@/components/shared/MotionPrimitives'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { UnifiedKickedEntry } from '@/features/admin/kicked/AdminKickedDialogs'
import { useViewMode } from '@/lib/preferences'
import { getInitials } from '@/lib/utils'
import { ROUTES } from '@/routes/route-registry'

export type KickedTabValue = 'all' | 'providers' | 'students'

type KickedSortOption = 'newest' | 'oldest' | 'name'

const SORT_LABELS: Record<KickedSortOption, string> = {
  newest: 'Newest Removed',
  oldest: 'Oldest Removed',
  name: 'Account Name (A-Z)',
}

interface AdminKickedSectionProps {
  entries: UnifiedKickedEntry[]
  activeTab: KickedTabValue
  onInspect: (entry: UnifiedKickedEntry) => void
  onRestore: (entry: UnifiedKickedEntry) => void
  onRestoreDemoArchive: () => void
}

export function AdminKickedSection({
  entries,
  activeTab,
  onInspect,
  onRestore,
  onRestoreDemoArchive,
}: AdminKickedSectionProps) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<KickedSortOption>('newest')
  const [viewMode, setViewMode] = useViewMode('admin-kicked-view', 'grid')

  const scopedEntries = useMemo(() => {
    if (activeTab === 'providers') {
      return entries.filter((item) => item.kind === 'provider')
    }
    if (activeTab === 'students') {
      return entries.filter((item) => item.kind === 'student')
    }
    return entries
  }, [activeTab, entries])

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase()

    return scopedEntries
      .filter((entry) => {
        if (!query) return true
        const haystack = [
          entry.id,
          entry.name,
          entry.subline,
          entry.reason,
          entry.kind,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(query)
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return b.removedAt.localeCompare(a.removedAt)
        }
        if (sortBy === 'oldest') {
          return a.removedAt.localeCompare(b.removedAt)
        }
        return a.name.localeCompare(b.name)
      })
  }, [scopedEntries, search, sortBy])

  const hasActiveSearch = search.trim().length > 0

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RiForbidLine className="size-4 text-destructive" />
              Kicked Accounts ({filteredEntries.length})
            </CardTitle>
            <CardDescription>
              Audit platform-removed course providers and students with removal
              dates, reasons, and account restore controls
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) setSortBy(value as KickedSortOption)
              }}
            >
              <SelectTrigger
                className="w-full sm:w-48"
                aria-label="Sort kicked accounts"
              >
                <SelectValue>
                  {(value: string | null) =>
                    SORT_LABELS[(value as KickedSortOption) ?? 'newest'] ??
                    SORT_LABELS.newest
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sort Archive</SelectLabel>
                  <SelectItem value="newest">Newest Removed</SelectItem>
                  <SelectItem value="oldest">Oldest Removed</SelectItem>
                  <SelectItem value="name">Account Name (A-Z)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <ViewModeToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel="Switch kicked accounts layout"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2 rounded-lg border bg-muted/20 p-3">
          <div className="relative flex-1">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search kicked accounts by name, ID, owner, or removal reason..."
              aria-label="Search kicked accounts"
              className="pl-8 pr-8"
            />
            {search ? (
              <ActionTooltip label="Clear search query">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <RiCloseLine />
                </Button>
              </ActionTooltip>
            ) : null}
          </div>

          {hasActiveSearch ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSearch('')}
            >
              Clear
            </Button>
          ) : null}
        </div>

        {scopedEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed p-10 text-center">
            <RiShieldCheckLine className="size-7 text-primary" />
            <p className="text-sm font-semibold text-foreground">
              No kicked{' '}
              {activeTab === 'providers'
                ? 'course providers'
                : activeTab === 'students'
                  ? 'students'
                  : 'accounts'}{' '}
              in archive
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Removed accounts appear here with full audit reasons. You can kick
              accounts from Course Providers or Students, or restore the sample
              moderation log.
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <Link
                to={ROUTES.admin.courseProviders}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Course Providers
              </Link>
              <Link
                to={ROUTES.admin.students}
                className={buttonVariants({ variant: 'outline', size: 'xs' })}
              >
                Open Students
              </Link>
              {entries.length === 0 ? (
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={onRestoreDemoArchive}
                >
                  <RiRestartLine />
                  Restore Sample Archive
                </Button>
              ) : null}
            </div>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm font-medium">
              No kicked accounts match your search
            </p>
            <p className="text-xs text-muted-foreground">
              Clear your search input to see all removed records in this view.
            </p>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setSearch('')}
            >
              Reset Search
            </Button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Removal Reason</TableHead>
                  <TableHead>Removed Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.map((entry) => (
                  <TableRow key={`${entry.kind}-${entry.id}`}>
                    <TableCell className="whitespace-normal">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="text-xs">
                            {getInitials(
                              entry.name,
                              entry.kind === 'provider' ? 'PR' : 'ST',
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-foreground">
                              {entry.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px]"
                            >
                              {entry.id}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {entry.subline}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          entry.kind === 'provider'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="text-[10px]"
                      >
                        {entry.kind === 'provider' ? 'Provider' : 'Student'}
                      </Badge>
                    </TableCell>

                    <TableCell className="max-w-md whitespace-normal text-xs text-muted-foreground">
                      {entry.reason}
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {entry.removedAt}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => onInspect(entry)}
                        >
                          <RiEyeLine />
                          Inspect
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          onClick={() => onRestore(entry)}
                        >
                          <RiRestartLine />
                          Restore
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredEntries.map((entry) => (
                <InteractiveCardFrame
                  key={`${entry.kind}-${entry.id}`}
                  className="flex flex-col justify-between gap-3.5 rounded-lg border bg-card p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar className="size-9 shrink-0">
                          <AvatarFallback className="text-xs">
                            {getInitials(
                              entry.name,
                              entry.kind === 'provider' ? 'PR' : 'ST',
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {entry.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px]"
                            >
                              {entry.id}
                            </Badge>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {entry.subline}
                          </p>
                        </div>
                      </div>

                      <Badge
                        variant={
                          entry.kind === 'provider'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="shrink-0 text-[10px]"
                      >
                        {entry.kind === 'provider' ? (
                          <RiBuildingLine />
                        ) : (
                          <RiGraduationCapLine />
                        )}
                        {entry.kind === 'provider' ? 'Provider' : 'Student'}
                      </Badge>
                    </div>

                    <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs">
                      <span className="font-semibold text-destructive">
                        Audit reason:{' '}
                      </span>
                      <span className="text-muted-foreground">
                        {entry.reason}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>Removed {entry.removedAt}</span>
                      {entry.removedByAdminId ? (
                        <span className="font-mono">
                          By {entry.removedByAdminId}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() => onInspect(entry)}
                    >
                      <RiEyeLine />
                      Inspect Audit
                    </Button>

                    <Button
                      type="button"
                      size="xs"
                      onClick={() => onRestore(entry)}
                    >
                      <RiRestartLine />
                      Restore Account
                    </Button>
                  </div>
                </InteractiveCardFrame>
              ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
