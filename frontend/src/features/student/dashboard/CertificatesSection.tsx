import { useState } from 'react'
import {
  RiAddLine,
  RiAwardLine,
  RiCheckLine,
  RiCoupon3Line,
  RiExternalLinkLine,
  RiFileCopyLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { ViewModeToggle } from '@/components/shared/ViewModeToggle'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { CertificateFormDialog } from '@/features/student/shared/CertificateFormDialog'
import { useViewMode } from '@/hooks/useViewMode'
import type { StudentCertificate, StudentCoupon } from '@/types/student'

interface CertificatesSectionProps {
  certificates: StudentCertificate[]
  coupons: StudentCoupon[]
  onAddCertificate: (cert: Omit<StudentCertificate, 'id' | 'source'>) => void
}

export function CertificatesSection({
  certificates,
  coupons,
  onAddCertificate,
}: CertificatesSectionProps) {
  const [open, setOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [viewMode, setViewMode] = useViewMode(
    'dashboard-certificates',
    'grid',
  )

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      toast.success(`Copied coupon ${code}.`)
      setTimeout(() => setCopiedCode((cur) => (cur === code ? null : cur)), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RiAwardLine className="size-4 text-primary" />
          Certificates
        </CardTitle>
        <CardDescription>
          Course certificates, external credentials synced with Profile, and
          certification coupons
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <ViewModeToggle
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="Switch certificates layout"
          />
          <Button type="button" size="sm" onClick={() => setOpen(true)}>
            <RiAddLine />
            Add External
          </Button>
          <CertificateFormDialog
            open={open}
            initialCertificate={null}
            onOpenChange={setOpen}
            onSave={onAddCertificate}
          />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
              : 'flex flex-col gap-3'
          }
        >
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="flex items-start justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <div className="font-medium">{cert.title}</div>
                <div className="text-xs text-muted-foreground">
                  {cert.issuer}, {cert.source === 'COURSE' ? 'Course' : 'External'},
                  issued {cert.issuedAt}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <ActionTooltip label={`Open credential for ${cert.title}`}>
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${cert.title}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <RiExternalLinkLine className="size-4" />
                  </a>
                </ActionTooltip>
              </div>
            </div>
          ))}
        </div>

        {coupons.length > 0 ? (
          <>
            <Separator />
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <RiCoupon3Line className="size-4 text-primary" />
                Certification Discount Coupons
              </div>
              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-dashed p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-semibold">{coupon.code}</div>
                    <div className="text-muted-foreground">
                      From {coupon.sourceCourseName} · Expires{' '}
                      {coupon.expiresAt}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-semibold text-primary">
                      {coupon.discountPercent}% off
                    </span>
                    <ActionTooltip label={`Copy coupon code ${coupon.code}`}>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => handleCopyCode(coupon.code)}
                      >
                        {copiedCode === coupon.code ? (
                          <RiCheckLine />
                        ) : (
                          <RiFileCopyLine />
                        )}
                        {copiedCode === coupon.code ? 'Copied' : 'Copy'}
                      </Button>
                    </ActionTooltip>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}
