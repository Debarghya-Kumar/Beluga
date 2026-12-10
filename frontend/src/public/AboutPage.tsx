import { Cta34 } from '@/components/cta34'
import { Investors1 } from '@/components/investors1'
import { Maps1 } from '@/components/maps1'
import { Team56 } from '@/components/team56'

export default function AboutPage() {
  return (
    <>
      <Team56 />

      <Maps1 className="border-t bg-muted/20" />

      <Investors1 className="border-t bg-background" />

      <Cta34 />
    </>
  )
}
