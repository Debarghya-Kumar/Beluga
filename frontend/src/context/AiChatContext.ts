import { createContext } from 'react'

import type {
  AiChatThread,
  AiMessage,
} from '@/features/ai-assistant/ai-assistant-data'
import type { DashboardRoleKey } from '@/routes/navigation'

export interface AiChatContextValue {
  threads: AiChatThread[]
  activeThreadId: string
  activeThread: AiChatThread
  messages: AiMessage[]
  isThinking: boolean
  thinkingThreadId: string | null
  selectThread: (threadId: string) => void
  createThread: () => void
  renameThread: (threadId: string, title: string) => void
  deleteThread: (threadId: string) => void
  sendPrompt: (
    rawText: string,
    activeRole: DashboardRoleKey,
    contextLabel: string,
  ) => void
  resetChat: () => void
}

export const AiChatContext = createContext<AiChatContextValue | null>(null)
