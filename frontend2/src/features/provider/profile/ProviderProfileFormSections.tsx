import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  RiAlertLine,
  RiBuildingLine,
  RiCheckLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiMapPinLine,
  RiPhoneLine,
  RiRestartLine,
  RiSaveLine,
} from '@remixicon/react'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { MobilePageTabs } from '@/components/shared/MobilePageTabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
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
import { Tabs, TabsContent } from '@/components/ui/tabs'
import {
  PROVIDER_TYPE_LABELS,
  PROVIDER_TYPE_OPTIONS,
  getProviderCategoryErrorCounts,
  resolveProviderProfileCategory,
  type ProviderProfileCategory,
  type ProviderProfileErrorKey,
  type ProviderProfileErrors,
} from '@/features/provider/profile/provider-profile-data'
import { isSafeHttpUrl } from '@/features/student/dashboard/student-skill-utils'
import { useHeaderTabCounts } from '@/hooks/useHeaderTabCounts'
import { FAST_TRANSITION } from '@/lib/motion'
import { ROUTES } from '@/routes/paths'
import type { Address, ProviderType } from '@/types/common'
import type { ProviderProfile } from '@/types/provider'

interface ProviderProfileFormSectionsProps {
  profile: ProviderProfile
  errors: ProviderProfileErrors
  activeTab: ProviderProfileCategory
  onTabChange: (tab: ProviderProfileCategory) => void
  isDirty: boolean
  errorAlertVisible: boolean
  onDismissErrorAlert: () => void
  onUpdateField: <K extends keyof ProviderProfile>(
    field: K,
    value: ProviderProfile[K],
    errorKey?: ProviderProfileErrorKey,
  ) => void
  onUpdateAddressField: <K extends keyof Address>(
    field: K,
    value: Address[K],
  ) => void
  onSave: () => void
  onReset: () => void
}

export function ProviderProfileFormSections({
  profile,
  errors,
  activeTab,
  onTabChange,
  isDirty,
  errorAlertVisible,
  onDismissErrorAlert,
  onUpdateField,
  onUpdateAddressField,
  onSave,
  onReset,
}: ProviderProfileFormSectionsProps) {
  const [copiedId, setCopiedId] = useState(false)
  const [copiedErrors, setCopiedErrors] = useState(false)

  const errorMessages = Object.values(errors).filter((msg): msg is string =>
    Boolean(msg),
  )
  const categoryErrors = getProviderCategoryErrorCounts(errors)
  useHeaderTabCounts(ROUTES.provider.profile, categoryErrors)

  const websiteValid = isSafeHttpUrl(profile.websiteUrl.trim())

  const handleCopyProviderId = async () => {
    try {
      await navigator.clipboard.writeText(profile.id)
      setCopiedId(true)
      toast.success(`Copied Provider ID "${profile.id}".`)
      setTimeout(() => setCopiedId(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleCopyErrors = async () => {
    try {
      await navigator.clipboard.writeText(errorMessages.join(' | '))
      setCopiedErrors(true)
      toast.success('Validation issues copied to clipboard.')
      setTimeout(() => setCopiedErrors(false), 2000)
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col gap-4"
      noValidate
    >
      <AnimatePresence initial={false}>
        {errorAlertVisible && errorMessages.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={FAST_TRANSITION}
          >
            <Alert
              variant="destructive"
              onClose={onDismissErrorAlert}
              closeLabel="Close provider profile validation alert"
            >
              <RiAlertLine />
              <AlertTitle>
                Please fix {errorMessages.length} profile{' '}
                {errorMessages.length === 1 ? 'field' : 'fields'}
              </AlertTitle>
              <AlertDescription className="flex flex-col gap-2.5">
                <span>{errorMessages.join(' ')}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <ActionTooltip label="Copy validation issues">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleCopyErrors}
                    >
                      {copiedErrors ? <RiCheckLine /> : <RiFileCopyLine />}
                      {copiedErrors ? 'Copied' : 'Copy'}
                    </Button>
                  </ActionTooltip>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={onDismissErrorAlert}
                  >
                    OK
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (typeof value === 'string') {
            onTabChange(resolveProviderProfileCategory(value))
          }
        }}
        className="flex flex-col gap-4"
      >
        <MobilePageTabs
          pathname={ROUTES.provider.profile}
          counts={categoryErrors}
          tone="issue"
          ariaLabel="Provider profile sections"
        />

        <TabsContent value="organization">
          <motion.div
            key="provider-tab-organization"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiBuildingLine className="size-4 text-primary" />
                  Organization Details
                </CardTitle>
                <CardDescription>
                  Server-issued Provider ID, organization name, owner name,
                  provider type (private or government), and website URL.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="provider-id">Provider ID</FieldLabel>
                    <div className="flex items-center gap-2">
                      <Input
                        id="provider-id"
                        value={profile.id}
                        disabled
                        readOnly
                        className="font-mono"
                      />
                      <ActionTooltip label="Copy Provider ID">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handleCopyProviderId}
                        >
                          {copiedId ? <RiCheckLine /> : <RiFileCopyLine />}
                          {copiedId ? 'Copied' : 'Copy'}
                        </Button>
                      </ActionTooltip>
                    </div>
                    <FieldDescription>
                      Assigned by the backend and locked against client edits.
                    </FieldDescription>
                  </Field>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field data-invalid={Boolean(errors.name)}>
                      <FieldLabel htmlFor="provider-name">
                        Organization Name
                      </FieldLabel>
                      <Input
                        id="provider-name"
                        value={profile.name}
                        onChange={(event) =>
                          onUpdateField('name', event.target.value, 'name')
                        }
                        placeholder="e.g. Apex Cloud Academy"
                      />
                      {errors.name ? (
                        <FieldError>{errors.name}</FieldError>
                      ) : null}
                    </Field>

                    <Field data-invalid={Boolean(errors.ownerName)}>
                      <FieldLabel htmlFor="provider-owner-name">
                        Owner Name
                      </FieldLabel>
                      <Input
                        id="provider-owner-name"
                        value={profile.ownerName}
                        onChange={(event) =>
                          onUpdateField(
                            'ownerName',
                            event.target.value,
                            'ownerName',
                          )
                        }
                        placeholder="e.g. Arvind Narayan"
                      />
                      {errors.ownerName ? (
                        <FieldError>{errors.ownerName}</FieldError>
                      ) : null}
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field data-invalid={Boolean(errors.providerType)}>
                      <FieldLabel htmlFor="provider-type">
                        Provider Type
                      </FieldLabel>
                      <Select
                        value={profile.providerType}
                        onValueChange={(value) => {
                          if (value) {
                            onUpdateField(
                              'providerType',
                              value as ProviderType,
                              'providerType',
                            )
                          }
                        }}
                      >
                        <SelectTrigger id="provider-type" className="w-full">
                          <SelectValue>
                            {(value: string | null) =>
                              PROVIDER_TYPE_LABELS[
                                (value as ProviderType) ?? 'PRIVATE'
                              ] ?? 'Private'
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Provider Classification</SelectLabel>
                            {PROVIDER_TYPE_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {errors.providerType ? (
                        <FieldError>{errors.providerType}</FieldError>
                      ) : null}
                    </Field>

                    <Field data-invalid={Boolean(errors.websiteUrl)}>
                      <FieldLabel htmlFor="provider-website">
                        Website URL
                      </FieldLabel>
                      <div className="flex items-center gap-2">
                        <Input
                          id="provider-website"
                          type="url"
                          value={profile.websiteUrl}
                          onChange={(event) =>
                            onUpdateField(
                              'websiteUrl',
                              event.target.value,
                              'websiteUrl',
                            )
                          }
                          placeholder="https://example.edu"
                        />
                        {websiteValid ? (
                          <ActionTooltip label="Open website in new tab">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                window.open(
                                  profile.websiteUrl.trim(),
                                  '_blank',
                                  'noopener,noreferrer',
                                )
                              }
                            >
                              <RiExternalLinkLine />
                              Open
                            </Button>
                          </ActionTooltip>
                        ) : null}
                      </div>
                      <FieldDescription>
                        Must use https:// or http:// scheme.
                      </FieldDescription>
                      {errors.websiteUrl ? (
                        <FieldError>{errors.websiteUrl}</FieldError>
                      ) : null}
                    </Field>
                  </div>
                </FieldGroup>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="contact">
          <motion.div
            key="provider-tab-contact"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiPhoneLine className="size-4 text-primary" />
                  Phone Numbers
                </CardTitle>
                <CardDescription>
                  Official primary phone and optional secondary phone for
                  learners and platform admins.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.primaryPhone)}>
                    <FieldLabel htmlFor="provider-primary-phone">
                      Primary Phone
                    </FieldLabel>
                    <Input
                      id="provider-primary-phone"
                      type="tel"
                      value={profile.primaryPhone}
                      onChange={(event) =>
                        onUpdateField(
                          'primaryPhone',
                          event.target.value,
                          'primaryPhone',
                        )
                      }
                      placeholder="+91 80 4123 9000"
                    />
                    {errors.primaryPhone ? (
                      <FieldError>{errors.primaryPhone}</FieldError>
                    ) : null}
                  </Field>

                  <Field data-invalid={Boolean(errors.secondaryPhone)}>
                    <FieldLabel htmlFor="provider-secondary-phone">
                      Secondary Phone (optional)
                    </FieldLabel>
                    <Input
                      id="provider-secondary-phone"
                      type="tel"
                      value={profile.secondaryPhone ?? ''}
                      onChange={(event) =>
                        onUpdateField(
                          'secondaryPhone',
                          event.target.value,
                          'secondaryPhone',
                        )
                      }
                      placeholder="Optional backup number"
                    />
                    <FieldDescription>
                      Leave empty if not applicable; saved as null.
                    </FieldDescription>
                    {errors.secondaryPhone ? (
                      <FieldError>{errors.secondaryPhone}</FieldError>
                    ) : null}
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="address">
          <motion.div
            key="provider-tab-address"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={FAST_TRANSITION}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RiMapPinLine className="size-4 text-primary" />
                  Registered Address
                </CardTitle>
                <CardDescription>
                  Complete organization address including district and 6-digit
                  pincode.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <FieldGroup>
                  <Field data-invalid={Boolean(errors.addressLine)}>
                    <FieldLabel htmlFor="provider-address-line">
                      Address Line
                    </FieldLabel>
                    <Input
                      id="provider-address-line"
                      value={profile.address.addressLine}
                      onChange={(event) =>
                        onUpdateAddressField('addressLine', event.target.value)
                      }
                      placeholder="Building, street, or campus"
                    />
                    {errors.addressLine ? (
                      <FieldError>{errors.addressLine}</FieldError>
                    ) : null}
                  </Field>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field data-invalid={Boolean(errors.city)}>
                      <FieldLabel htmlFor="provider-city">City</FieldLabel>
                      <Input
                        id="provider-city"
                        value={profile.address.city}
                        onChange={(event) =>
                          onUpdateAddressField('city', event.target.value)
                        }
                        placeholder="Bengaluru"
                      />
                      {errors.city ? (
                        <FieldError>{errors.city}</FieldError>
                      ) : null}
                    </Field>

                    <Field data-invalid={Boolean(errors.district)}>
                      <FieldLabel htmlFor="provider-district">
                        District
                      </FieldLabel>
                      <Input
                        id="provider-district"
                        value={profile.address.district}
                        onChange={(event) =>
                          onUpdateAddressField('district', event.target.value)
                        }
                        placeholder="Bengaluru Urban"
                      />
                      {errors.district ? (
                        <FieldError>{errors.district}</FieldError>
                      ) : null}
                    </Field>

                    <Field data-invalid={Boolean(errors.state)}>
                      <FieldLabel htmlFor="provider-state">State</FieldLabel>
                      <Input
                        id="provider-state"
                        value={profile.address.state}
                        onChange={(event) =>
                          onUpdateAddressField('state', event.target.value)
                        }
                        placeholder="Karnataka"
                      />
                      {errors.state ? (
                        <FieldError>{errors.state}</FieldError>
                      ) : null}
                    </Field>

                    <Field data-invalid={Boolean(errors.pincode)}>
                      <FieldLabel htmlFor="provider-pincode">
                        Pincode
                      </FieldLabel>
                      <Input
                        id="provider-pincode"
                        inputMode="numeric"
                        maxLength={6}
                        value={profile.address.pincode}
                        onChange={(event) =>
                          onUpdateAddressField('pincode', event.target.value)
                        }
                        placeholder="560038"
                      />
                      {errors.pincode ? (
                        <FieldError>{errors.pincode}</FieldError>
                      ) : null}
                    </Field>
                  </div>
                </FieldGroup>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      <AnimatePresence initial={false}>
        {isDirty ? (
          <motion.div
            key="provider-profile-floating-save-bar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={FAST_TRANSITION}
            className="sticky bottom-4 z-10 mt-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card/95 px-4 py-3 shadow-lg ring-1 ring-foreground/5 backdrop-blur-xs"
          >
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className="size-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>You have unsaved changes across profile tabs.</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ActionTooltip label="Discard unsaved profile changes">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onReset}
                >
                  <RiRestartLine />
                  Discard Changes
                </Button>
              </ActionTooltip>
              <ActionTooltip label="Save profile updates">
                <Button type="submit" size="sm">
                  <RiSaveLine />
                  Save Profile
                </Button>
              </ActionTooltip>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </form>
  )
}
