import { useContext } from 'react'

import { AiChatContext, type AiChatContextValue } from '@/context/AiChatContext'

export function useAiChat(): AiChatContextValue {
  const ctx = useContext(AiChatContext)
  if (!ctx) {
    throw new Error('useAiChat must be used within an AiChatProvider.')
  }
  return ctx
}
