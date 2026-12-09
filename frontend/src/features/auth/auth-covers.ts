export const FALLBACK_AUTH_COVER = '/auth-cover.svg'

export const UNSPLASH_AUTH_COVERS = [
  'https://images.unsplash.com/photo-1629904853893-c2c8981a1dc5?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
] as const

export function getRandomAuthCover(): string {
  const index = Math.floor(Math.random() * UNSPLASH_AUTH_COVERS.length)
  return UNSPLASH_AUTH_COVERS[index] ?? FALLBACK_AUTH_COVER
}
