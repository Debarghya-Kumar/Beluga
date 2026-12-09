import {
  RiAddLine,
  RiBookOpenLine,
  RiCheckLine,
  RiExternalLinkLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { ProviderEvaluatedRole } from '@/features/provider/roles/provider-roles-data'
import { formatRoleExperience } from '@/features/student/roles/student-roles-data'
import { ROUTES } from '@/routes/route-registry'

interface ProviderRoleDetailDialogProps {
  entry: ProviderEvaluatedRole | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProviderRoleDetailDialog({
  entry,
  open,
  onOpenChange,
}: ProviderRoleDetailDialogProps) {
  if (!entry) return null

  const { role, coveredSkills, missingSkills, coveragePercent, matchingCourses } =
    entry
  const coveredSet = new Set(coveredSkills.map((s) => s.toLowerCase()))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{role.title}</DialogTitle>
          <DialogDescription>
            {role.category} · {role.payLpa} LPA ·{' '}
            {formatRoleExperience(role.experienceYears)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-xs">
          <Progress value={coveragePercent} className="gap-1.5">
            <span className="font-medium text-muted-foreground">
              Your Catalog Coverage
            </span>
            <span className="ml-auto font-semibold tabular-nums text-foreground">
              {coveredSkills.length}/{role.requiredSkills.length} skills (
              {coveragePercent}%)
            </span>
          </Progress>

          <div className="max-h-60 overflow-y-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Required Skill</TableHead>
                  <TableHead>Catalog Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {role.requiredSkills.map((skill) => {
                  const isCovered = coveredSet.has(skill.toLowerCase())
                  return (
                    <TableRow key={skill}>
                      <TableCell className="font-medium">{skill}</TableCell>
                      <TableCell>
                        {isCovered ? (
                          <span className="inline-flex items-center gap-1 font-medium text-primary">
                            <RiCheckLine className="size-3.5" />
                            Covered by your courses
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            Opportunity gap
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="flex items-center gap-1.5 font-semibold text-foreground">
              <RiBookOpenLine className="size-3.5 text-primary" />
              Matching Courses in Your Catalog ({matchingCourses.length})
            </h4>
            {matchingCourses.length === 0 ? (
              <p className="rounded-lg border border-dashed p-3 text-muted-foreground">
                None of your currently available courses cover skills for this
                role yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {matchingCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/20 p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">
                        {course.name}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {course.skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant={
                              role.requiredSkills.some(
                                (r) => r.toLowerCase() === skill.toLowerCase(),
                              )
                                ? 'secondary'
                                : 'outline'
                            }
                            className="text-[10px] font-normal"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Link
                      to={`${ROUTES.provider.courses}?course=${course.id}`}
                      onClick={() => onOpenChange(false)}
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'xs',
                      })}
                    >
                      Open Course
                      <RiExternalLinkLine />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="flex-wrap gap-2">
          {missingSkills.length > 0 ? (
            <Link
              to={`${ROUTES.provider.courses}?create=1`}
              onClick={() => onOpenChange(false)}
              className={buttonVariants({ size: 'sm' })}
            >
              <RiAddLine />
              Add Course for Missing Skills
            </Link>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
