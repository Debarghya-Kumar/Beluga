import { useState } from 'react'

import { INITIAL_CERTIFICATES } from '@/features/student/dashboard/student-dashboard-data'
import type { StudentCertificate } from '@/types/student'

const CERTIFICATES_STORAGE_KEY = 'skilltrack-student-certificates'

function isValidCertificate(item: unknown): item is StudentCertificate {
  if (!item || typeof item !== 'object') return false
  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    typeof record.issuer === 'string' &&
    (record.source === 'COURSE' || record.source === 'EXTERNAL') &&
    typeof record.issuedAt === 'string' &&
    typeof record.credentialUrl === 'string'
  )
}

function readStoredCertificates(): StudentCertificate[] {
  try {
    const raw = localStorage.getItem(CERTIFICATES_STORAGE_KEY)
    if (!raw) return INITIAL_CERTIFICATES
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidCertificate)
    }
  } catch {
    // Ignore storage access or malformed JSON errors
  }
  return INITIAL_CERTIFICATES
}

function writeStoredCertificates(items: StudentCertificate[]) {
  try {
    localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage access errors
  }
}

export function useStudentCertificates() {
  const [certificates, setCertificates] = useState<StudentCertificate[]>(
    readStoredCertificates,
  )

  const addCertificate = (
    cert: Omit<StudentCertificate, 'id' | 'source'>,
  ): StudentCertificate => {
    const next: StudentCertificate = {
      ...cert,
      id: `cert-${Date.now()}`,
      source: 'EXTERNAL',
    }
    setCertificates((prev) => {
      const updated = [next, ...prev]
      writeStoredCertificates(updated)
      return updated
    })
    return next
  }

  const updateCertificate = (
    id: string,
    patch: Omit<StudentCertificate, 'id' | 'source'>,
  ) => {
    setCertificates((prev) => {
      const updated = prev.map((item) =>
        item.id === id && item.source === 'EXTERNAL'
          ? { ...item, ...patch }
          : item,
      )
      writeStoredCertificates(updated)
      return updated
    })
  }

  const removeCertificate = (id: string) => {
    setCertificates((prev) => {
      const updated = prev.filter(
        (item) => !(item.id === id && item.source === 'EXTERNAL'),
      )
      writeStoredCertificates(updated)
      return updated
    })
  }

  return {
    certificates,
    addCertificate,
    updateCertificate,
    removeCertificate,
  }
}
