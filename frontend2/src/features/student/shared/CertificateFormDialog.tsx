import { useState } from 'react'
import { toast } from 'sonner'

import { DatePicker } from '@/components/shared/DatePicker'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import type { StudentCertificate } from '@/types/student'

interface CertificateFormDialogProps {
  open: boolean
  initialCertificate: StudentCertificate | null
  onOpenChange: (open: boolean) => void
  onSave: (cert: Omit<StudentCertificate, 'id' | 'source'>) => void
}

function CertificateDialogForm({
  initialCertificate,
  onClose,
  onSave,
}: {
  initialCertificate: StudentCertificate | null
  onClose: () => void
  onSave: (cert: Omit<StudentCertificate, 'id' | 'source'>) => void
}) {
  const [title, setTitle] = useState(() => initialCertificate?.title ?? '')
  const [issuer, setIssuer] = useState(() => initialCertificate?.issuer ?? '')
  const [issuedAt, setIssuedAt] = useState(
    () => initialCertificate?.issuedAt ?? '',
  )
  const [credentialUrl, setCredentialUrl] = useState(() =>
    initialCertificate?.credentialUrl &&
    initialCertificate.credentialUrl !== 'https://skilltrack.local/external'
      ? initialCertificate.credentialUrl
      : '',
  )

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !issuer.trim()) {
      toast.error('Please fill in the certificate title and issuing organization.')
      return
    }
    if (!issuedAt) {
      toast.error('Please select the certificate issue date.')
      return
    }
    if (credentialUrl.trim() && !isSafeHttpUrl(credentialUrl.trim())) {
      toast.error('Credential URL must start with http:// or https://')
      return
    }
    onSave({
      title: title.trim(),
      issuer: issuer.trim(),
      issuedAt,
      credentialUrl:
        credentialUrl.trim() || 'https://skilltrack.local/external',
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>
          {initialCertificate ? 'Edit Certification' : 'Add Certification'}
        </DialogTitle>
        <DialogDescription>
          Add an external license or certification to your profile and
          dashboard.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shared-cert-title">Certification Name</Label>
          <Input
            id="shared-cert-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Kubernetes Administrator (CKA)"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shared-cert-issuer">Issuing Organization</Label>
          <Input
            id="shared-cert-issuer"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="CNCF / Linux Foundation"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shared-cert-date">Issue Date</Label>
          <DatePicker
            id="shared-cert-date"
            value={issuedAt}
            onChange={setIssuedAt}
            placeholder="Select issue date"
            disableFuture
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shared-cert-url">Credential URL (optional)</Label>
          <Input
            id="shared-cert-url"
            type="url"
            value={credentialUrl}
            onChange={(e) => setCredentialUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          {initialCertificate ? 'Update Certification' : 'Save Certification'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function CertificateFormDialog({
  open,
  initialCertificate,
  onOpenChange,
  onSave,
}: CertificateFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? (
          <CertificateDialogForm
            key={initialCertificate?.id ?? 'new'}
            initialCertificate={initialCertificate}
            onClose={() => onOpenChange(false)}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
