import { cn } from 'cn'

export interface Investors1Logo {
  src: string
  alt: string
}

export interface Investors1Item {
  name: string
  logo: Investors1Logo
}

export interface Investors1Props {
  label?: string
  heading?: string
  description?: string
  investors?: Investors1Item[]
  className?: string
}

const defaultProps: Investors1Props = {
  label: 'Training & Outcome Ecosystem',
  heading: 'Trusted by academies, polytechnics, and workforce partners',
  description:
    'Eight accredited institutions and ecosystem backers helping Beluga measure verified skills and long-term IT career progression.',
  investors: [
    {
      name: 'Apex Cloud Academy',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/sequoia.svg',
        alt: 'Apex Cloud Academy',
      },
    },
    {
      name: 'CraftCode Labs',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/a16z.svg',
        alt: 'CraftCode Labs',
      },
    },
    {
      name: 'National Skill Cloud Institute',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/accel.svg',
        alt: 'National Skill Cloud Institute',
      },
    },
    {
      name: 'SecOps Guild',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/kleiner-perkins.svg',
        alt: 'SecOps Guild',
      },
    },
    {
      name: 'DataForge Polytechnic',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/greylock.svg',
        alt: 'DataForge Polytechnic',
      },
    },
    {
      name: 'CloudScale Academy',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/lightspeed.svg',
        alt: 'CloudScale Academy',
      },
    },
    {
      name: 'AIStack Guild',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/founders-fund.svg',
        alt: 'AIStack Guild',
      },
    },
    {
      name: 'Bharat Embedded Institute',
      logo: {
        src: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/investors/khosla.svg',
        alt: 'Bharat Embedded Institute',
      },
    },
  ],
}

const MAX_INVESTORS = 8

function Investors1({
  label = defaultProps.label,
  heading = defaultProps.heading,
  description = defaultProps.description,
  investors = defaultProps.investors,
  className,
}: Partial<Investors1Props>) {
  const firms = (investors ?? []).slice(0, MAX_INVESTORS)

  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-12">
          <div className="flex flex-col items-center gap-3 text-center">
            {label ? (
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                {label}
              </p>
            ) : null}
            {heading ? (
              <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {heading}
              </h2>
            ) : null}
            {description ? (
              <p className="max-w-2xl text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border sm:grid-cols-4">
            {firms.map((firm) => (
              <li
                key={firm.name}
                className="flex flex-col items-center justify-center gap-5 bg-background px-6 py-12"
              >
                <img
                  src={firm.logo.src}
                  alt={firm.logo.alt}
                  loading="lazy"
                  className="h-8 w-full max-w-36 object-contain dark:invert"
                />
                <p className="text-sm font-medium">{firm.name}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export { Investors1 }
