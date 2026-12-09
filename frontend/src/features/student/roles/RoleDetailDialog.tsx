import {
  RiAddLine,
  RiBookOpenLine,
  RiDeleteBinLine,
} from '@remixicon/react'
import { Link } from 'react-router-dom'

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
import type { CatalogCareerRole } from '@/features/student/roles/student-roles-data'
import { ROUTES } from '@/routes/route-registry'

export interface EvaluatedCatalogRole {
  role: CatalogCareerRole
  complied: string[]
  left: string[]
  percent: number
}

interface RoleDetailDialogProps {
  entry: EvaluatedCatalogRole | null
  open: boolean
  isGoalRole: boolean
  onOpenChange: (open: boolean) => void
  onToggleGoalRole: (role: CatalogCareerRole) => void
}

export function RoleDetailDialog({
  entry,
  open,
  isGoalRole,
  onOpenChange,
  onToggleGoalRole,
}: RoleDetailDialogProps) {
  if (!entry) return null

  const { role, complied, left, percent } = entry
  const coveredSet = new Set(complied.map((s) => s.toLowerCase()))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{role.title}</DialogTitle>
          <DialogDescription>
            {role.category} · {role.payLpa} LPA ·{' '}
            {role.experienceYears === 0
              ? '0 yrs (Entry)'
              : `${role.experienceYears}+ yrs`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 text-xs">
          <Progress value={percent} className="gap-1.5">
            <span className="font-medium text-muted-foreground">
              Required Skills Match
            </span>
            <span className="ml-auto font-semibold text-foreground tabular-nums">
              {complied.length}/{role.requiredSkills.length} ({percent}%)
            </span>
          </Progress>

          <div className="max-h-64 overflow-y-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Skill</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {role.requiredSkills.map((skill) => {
                  const isCovered = coveredSet.has(skill.toLowerCase())
                  return (
                    <TableRow key={skill}>
                      <TableCell className="font-medium">{skill}</TableCell>
                      <TableCell
                        className={
                          isCovered ? 'text-primary' : 'text-muted-foreground'
                        }
                      >
                        {isCovered ? 'Covered' : 'Missing'}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter className="flex-wrap gap-2">
          {left.length > 0 ? (
            <Link
              to={`${ROUTES.student.courses}?tab=recommended`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              onClick={() => onOpenChange(false)}
            >
              <RiBookOpenLine />
              Find Courses
            </Link>
          ) : null}
          <Button
            type="button"
            variant={isGoalRole ? 'outline' : 'default'}
            size="sm"
            onClick={() => {
              onToggleGoalRole(role)
              onOpenChange(false)
            }}
          >
            {isGoalRole ? <RiDeleteBinLine /> : <RiAddLine />}
            {isGoalRole ? 'Remove Goal' : 'Add Goal'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
