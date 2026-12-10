import Aurora from '@/components/Aurora'
import { Blog7 } from '@/components/blog7'
import { Cta34 } from '@/components/cta34'
import CurvedLoop from '@/components/CurvedLoop'
import { Gallery97 } from '@/components/gallery97'
import Grainient from '@/components/Grainient'
import { Hero7 } from '@/components/hero7'
import { Immersive1 } from '@/components/immersive1'
import { Investors1 } from '@/components/investors1'
import { Maps1 } from '@/components/maps1'
import { Newsletter1 } from '@/components/newsletter1'
import { Press1 } from '@/components/press1'
import { Pricing4 } from '@/components/pricing4'
import { Process1 } from '@/components/process1'
import {
  AsciiBackground,
  DotGridBackground,
  GradientWashBackground,
  GridBeamsBackground,
  ParticlesBackground,
  SpotlightBackground,
  SquaresBackground,
  WavesBackground,
} from '@/components/section-backgrounds'
import { Team56 } from '@/components/team56'
import { BackgroundCubesGrid } from '@/components/ui/background-cubes-grid'
import { useTheme } from '@/hooks/useTheme'
import { PUBLIC_HERO_PROPS } from '@/public/public-marketing-data'

export default function LandingPage() {
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <Aurora
          colorStops={['#5227FF', '#7cff67', '#5227FF']}
          amplitude={1}
          blend={0.5}
          height={0.45}
          speed={1}
          glow={0.6}
          lightMode={isLight}
          opacity={isLight ? 0.55 : 0.8}
          className="pointer-events-none !absolute inset-0 -z-10"
        />
        <Hero7 {...PUBLIC_HERO_PROPS} className="pb-14" />
        <div
          aria-label="Beluga platform highlights"
          className="mx-auto max-w-7xl px-4 pb-12 sm:px-6"
        >
          <CurvedLoop
            marqueeText="Verified Training Institutes · Career Outcomes · Real Reviews · Beluga"
            shape="wave"
            curveAmount={70}
            speed={1.4}
            direction="left"
            fontSize={38}
            fontWeight={600}
            letterSpacing={1}
            separator="✦"
            separatorColor="#f97316"
            edgeFade={0.18}
            scrollBoost={0.4}
            pauseOnHover
            interactive
            className="font-sans text-foreground/80"
          />
        </div>
      </div>

      <div className="relative isolate overflow-hidden border-t bg-muted/20">
        <BackgroundCubesGrid
          variant="isometric"
          className="pointer-events-none !absolute inset-0 -z-10 opacity-35 dark:opacity-25"
        />
        <Newsletter1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-background">
        <GradientWashBackground variant="cool" />
        <AsciiBackground />
        <Process1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-muted/20">
        <DotGridBackground />
        <Gallery97 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-background">
        <Grainient
          type="radial"
          colors={['#0f172a', '#1e1b4b', '#9a3412', '#f97316', '#fed7aa']}
          flow={0.8}
          silk={0.35}
          grainAmount={0.08}
          lightMode={isLight}
          className="pointer-events-none !absolute inset-0 -z-10 opacity-20 dark:opacity-35"
        />
        <Immersive1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-muted/20">
        <SquaresBackground />
        <AsciiBackground variant="dense" />
        <Blog7 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-background">
        <WavesBackground />
        <Press1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-muted/20">
        <GradientWashBackground variant="cool" />
        <ParticlesBackground />
        <Team56 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-background">
        <DotGridBackground variant="accent" />
        <Maps1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-muted/20">
        <GradientWashBackground variant="cool" />
        <SpotlightBackground align="right" />
        <Investors1 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden border-t bg-background">
        <GradientWashBackground variant="warm" />
        <GridBeamsBackground />
        <Pricing4 className="bg-transparent" />
      </div>

      <div className="relative isolate overflow-hidden bg-muted/20">
        <Grainient
          colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
          angle={55}
          flow={0.8}
          silk={0.35}
          grainAmount={0.08}
          lightMode={isLight}
          className="pointer-events-none !absolute inset-0 -z-10 opacity-18 dark:opacity-30"
        />
        <Cta34 className="bg-transparent" />
      </div>
    </>
  )
}
