import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { AiChatContext } from '@/context/AiChatContext'
import {
  buildInitialAiThreads,
  deriveThreadTitle,
  generateAssistantReply,
  type AiChatThread,
  type AiMessage,
} from '@/features/ai-assistant/ai-assistant-data'
import type { DashboardRoleKey } from '@/routes/route-registry'

const THINKING_DELAY_MS = 420

function createEmptyThread(): AiChatThread {
  return {
    id: `thread-${Date.now()}`,
    title: 'New Chat',
    updatedAtLabel: 'Just now',
    messages: [],
  }
}

export function AiChatProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<AiChatThread[]>(() =>
    buildInitialAiThreads(),
  )
  const [activeThreadId, setActiveThreadId] = useState<string>(
    () => threads[0]?.id ?? 'thread-new',
  )
  const [thinkingThreadId, setThinkingThreadId] = useState<string | null>(null)
  const replyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current)
      }
    }
  }, [])

  const activeThread = useMemo(
    () =>
      threads.find((thread) => thread.id === activeThreadId) ??
      threads[0] ??
      createEmptyThread(),
    [activeThreadId, threads],
  )

  const selectThread = useCallback((threadId: string) => {
    setActiveThreadId(threadId)
  }, [])

  const createThread = useCallback(() => {
    const existingEmpty = threads.find((thread) => thread.messages.length === 0)
    if (existingEmpty) {
      setActiveThreadId(existingEmpty.id)
      return
    }
    const fresh = createEmptyThread()
    setThreads((prev) => [fresh, ...prev])
    setActiveThreadId(fresh.id)
  }, [threads])

  const renameThread = useCallback((threadId: string, title: string) => {
    const cleaned = title.trim()
    if (!cleaned) return
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId ? { ...thread, title: cleaned } : thread,
      ),
    )
  }, [])

  const deleteThread = useCallback(
    (threadId: string) => {
      if (thinkingThreadId === threadId && replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current)
        replyTimerRef.current = null
        setThinkingThreadId(null)
      }
      setThreads((prev) => {
        const remaining = prev.filter((thread) => thread.id !== threadId)
        if (remaining.length === 0) {
          const fresh = createEmptyThread()
          setActiveThreadId(fresh.id)
          return [fresh]
        }
        if (activeThreadId === threadId) {
          setActiveThreadId(remaining[0].id)
        }
        return remaining
      })
    },
    [activeThreadId, thinkingThreadId],
  )

  const sendPrompt = useCallback(
    (
      rawText: string,
      activeRole: DashboardRoleKey,
      contextLabel: string,
    ) => {
      const trimmed = rawText.trim()
      if (!trimmed || thinkingThreadId !== null) return

      const targetThreadId = activeThread.id
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
      const userMessage: AiMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: nowLabel,
      }

      setThreads((prev) =>
        prev.map((thread) => {
          if (thread.id !== targetThreadId) return thread
          const shouldRetitle =
            thread.messages.length === 0 && thread.title === 'New Chat'
          return {
            ...thread,
            title: shouldRetitle ? deriveThreadTitle(trimmed) : thread.title,
            updatedAtLabel: 'Just now',
            messages: [...thread.messages, userMessage],
          }
        }),
      )
      setThinkingThreadId(targetThreadId)

      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current)
      }

      replyTimerRef.current = window.setTimeout(() => {
        const replyPayload = generateAssistantReply(
          trimmed,
          activeRole,
          contextLabel,
        )
        const assistantMessage: AiMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          createdAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          ...replyPayload,
        }
        setThreads((prev) =>
          prev.map((thread) =>
            thread.id === targetThreadId
              ? {
                  ...thread,
                  updatedAtLabel: 'Just now',
                  messages: [...thread.messages, assistantMessage],
                }
              : thread,
          ),
        )
        setThinkingThreadId(null)
        replyTimerRef.current = null
      }, THINKING_DELAY_MS)
    },
    [activeThread.id, thinkingThreadId],
  )

  const resetChat = useCallback(() => {
    if (
      thinkingThreadId === activeThread.id &&
      replyTimerRef.current !== null
    ) {
      window.clearTimeout(replyTimerRef.current)
      replyTimerRef.current = null
      setThinkingThreadId(null)
    }
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? { ...thread, title: 'New Chat', updatedAtLabel: 'Just now', messages: [] }
          : thread,
      ),
    )
  }, [activeThread.id, thinkingThreadId])

  return (
    <AiChatContext.Provider
      value={{
        threads,
        activeThreadId: activeThread.id,
        activeThread,
        messages: activeThread.messages,
        isThinking: thinkingThreadId !== null,
        thinkingThreadId,
        selectThread,
        createThread,
        renameThread,
        deleteThread,
        sendPrompt,
        resetChat,
      }}
    >
      {children}
    </AiChatContext.Provider>
  )
}
