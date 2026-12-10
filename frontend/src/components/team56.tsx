import { cn } from 'cn'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { getInitials } from '@/lib/utils'

export interface TeamMember {
  id: string
  name: string
  role: string
  avatar: string
}

export interface Team56Props {
  heading: string
  description: string
  members: TeamMember[]
  className?: string
}

type Props = Partial<Team56Props>

const AVATAR_BASE =
  'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars'

const defaultProps: Team56Props = {
  heading: 'Meet the Educators & Team',
  description:
    'Program directors, curriculum leads, and outcome mentors connecting training institutes with measurable IT career growth.',
  members: [
    {
      id: 'member-1',
      name: 'Arvind Narayan',
      role: 'Founder, Apex Cloud Academy',
      avatar: `${AVATAR_BASE}/avatar1.webp`,
    },
    {
      id: 'member-2',
      name: 'Niharika Sen',
      role: 'Director, CraftCode Labs',
      avatar: `${AVATAR_BASE}/avatar2.webp`,
    },
    {
      id: 'member-3',
      name: 'Prof. Sanjay Tiwari',
      role: 'Dean, National Skill Cloud Institute',
      avatar: `${AVATAR_BASE}/avatar3.webp`,
    },
    {
      id: 'member-4',
      name: 'Dr. Kavitha Subramanian',
      role: 'Principal, DataForge Polytechnic',
      avatar: `${AVATAR_BASE}/avatar4.webp`,
    },
    {
      id: 'member-5',
      name: 'Devendra Chauhan',
      role: 'Head of AppSec, SecOps Guild',
      avatar: `${AVATAR_BASE}/avatar5.webp`,
    },
    {
      id: 'member-6',
      name: 'Riya Kulkarni',
      role: 'Cloud & DevOps Curriculum Lead',
      avatar: `${AVATAR_BASE}/avatar6.webp`,
    },
    {
      id: 'member-7',
      name: 'Sneha Iyer',
      role: 'Career Outcomes & ATS Lead',
      avatar: `${AVATAR_BASE}/avatar7.webp`,
    },
    {
      id: 'member-8',
      name: 'Amitendu Roy',
      role: 'Backend Engineering Mentor',
      avatar: `${AVATAR_BASE}/avatar8.webp`,
    },
  ],
}

function Team56({
  heading = defaultProps.heading,
  description = defaultProps.description,
  members = defaultProps.members,
  className,
}: Props) {
  return (
    <section className={cn('py-32', className)}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-14">
          <div className="flex flex-col gap-4">
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
              {heading}
            </h2>
            <p className="max-w-5xl text-muted-foreground lg:text-lg">
              {description}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {members.map((member) => (
              <Card
                key={member.id}
                className="items-center border-0 bg-muted text-center shadow-none ring-0"
              >
                <CardContent className="flex flex-col items-center gap-4">
                  <Avatar className="size-20 border lg:size-24">
                    <AvatarImage src={member.avatar} alt={member.name} />
                    <AvatarFallback>
                      {getInitials(member.name, 'BL')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{member.name}</p>
                    <p className="text-muted-foreground">{member.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export { Team56 }
