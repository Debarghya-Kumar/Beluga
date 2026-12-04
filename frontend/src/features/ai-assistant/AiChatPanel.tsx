import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowRightUpLine,
  RiChat3Line,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiFileCopyLine,
  RiLightbulbLine,
  RiPencilLine,
  RiRefreshLine,
  RiSendPlaneFill,
  RiSideBarLine,
  RiSparkling2Line,
  RiUserLine,
} from '@remixicon/react'
import { useLocation, useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import { toast } from 'sonner'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message'
import { Skeleton } from '@/components/ui/skeleton'
import {
  getSuggestedPromptsForContext,
  type AiMessage,
} from '@/features/ai-assistant/ai-assistant-data'
import { useIsMobile } from '@/hooks/use-mobile'
import { useAiChat } from '@/hooks/useAiChat'
import { FAST_TRANSITION } from '@/lib/motion'
import { readStoredBoolean, writeStoredBoolean } from '@/lib/utils'
import {
  getPageTitleFromPathname,
  getRoleFromPathname,
} from '@/routes/navigation'
import { ROUTES } from '@/routes/paths'

const AI_PAGE_HISTORY_STORAGE_KEY = 'skilltrack-ai-page-history-open'

interface AiChatPanelProps {
  variant?: 'sidebar' | 'page'
  aiCanSeePage?: boolean
  onToggleAiCanSeePage?: () => void
  onNavigateRoute?: (route: string) => void
  sidebarHeaderEndSlot?: ReactNode
  className?: string
}

/**
 * Shared conversational AI window used in both the right sidebar and the full Helper AI page.
 */
export function AiChatPanel({
  variant = 'sidebar',
  aiCanSeePage = true,
  onToggleAiCanSeePage,
  onNavigateRoute,
  sidebarHeaderEndSlot,
  className,
}: AiChatPanelProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const {
    threads,
    activeThreadId,
    activeThread,
    messages,
    thinkingThreadId,
    selectThread,
    createThread,
    renameThread,
    deleteThread,
    sendPrompt,
    resetChat,
  } = useAiChat()

  const activeRole = getRoleFromPathname(pathname)
  const pageTitle = getPageTitleFromPathname(pathname)

  const [promptInput, setPromptInput] = useState('')
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null)
  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState<boolean>(() =>
    readStoredBoolean(AI_PAGE_HISTORY_STORAGE_KEY, true),
  )
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false)
  const [threadSearch, setThreadSearch] = useState('')
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')

  const bottomAnchorRef = useRef<HTMLDivElement | null>(null)

  const isPage = variant === 'page'
  const isActiveThinking = thinkingThreadId === activeThreadId
  const isAnyThinking = thinkingThreadId !== null
  const isHistoryOpen = isMobile ? mobileHistoryOpen : desktopHistoryOpen

  const suggestedPrompts = useMemo(
    () =>
      getSuggestedPromptsForContext(
        activeRole,
        isPage ? 'Helper AI' : pageTitle,
      ),
    [activeRole, isPage, pageTitle],
  )

  const filteredThreads = useMemo(() => {
    const query = threadSearch.trim().toLowerCase()
    if (!query) return threads
    return threads.filter(
      (thread) =>
        thread.title.toLowerCase().includes(query) ||
        thread.messages.some((msg) =>
          msg.content.toLowerCase().includes(query),
        ),
    )
  }, [threadSearch, threads])

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeThreadId, messages, isActiveThinking])

  const toggleHistorySidebar = () => {
    if (isMobile) {
      setMobileHistoryOpen((prev) => !prev)
      return
    }
    setDesktopHistoryOpen((prev) => {
      const next = !prev
      writeStoredBoolean(AI_PAGE_HISTORY_STORAGE_KEY, next)
      return next
    })
  }

  const handleNavigate = (route: string) => {
    navigate(route)
    onNavigateRoute?.(route)
  }

  const handleSend = (rawText: string) => {
    if (!rawText.trim() || isAnyThinking) return
    sendPrompt(rawText, activeRole, aiCanSeePage ? pageTitle : 'Workspace')
    setPromptInput('')
  }

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    handleSend(promptInput)
  }

  const handleReset = () => {
    resetChat()
    setPromptInput('')
  }

  const handleSelectThread = (threadId: string) => {
    selectThread(threadId)
    setEditingThreadId(null)
    if (isMobile) {
      setMobileHistoryOpen(false)
    }
  }

  const handleCreateThread = () => {
    createThread()
    setEditingThreadId(null)
    if (isMobile) {
      setMobileHistoryOpen(false)
    }
  }

  const startRename = (threadId: string, currentTitle: string) => {
    setEditingThreadId(threadId)
    setEditingTitle(currentTitle)
  }

  const commitRename = () => {
    if (editingThreadId && editingTitle.trim()) {
      renameThread(editingThreadId, editingTitle.trim())
    }
    setEditingThreadId(null)
    setEditingTitle('')
  }

  const handleDeleteThread = (threadId: string, title: string) => {
    deleteThread(threadId)
    if (editingThreadId === threadId) {
      setEditingThreadId(null)
    }
    toast.success(`Deleted "${title}".`)
  }

  const handleCopyMessage = async (message: AiMessage) => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedMsgId(message.id)
      toast.success('AI response copied to clipboard.')
      setTimeout(
        () => setCopiedMsgId((cur) => (cur === message.id ? null : cur)),
        2000,
      )
    } catch {
      toast.error('Clipboard copy failed.')
    }
  }

  const historySidebarContent = (
    <div className="flex size-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-3 py-2.5">
        <span className="text-xs font-semibold tracking-tight text-foreground">
          Conversations ({threads.length})
        </span>
        <div className="flex items-center gap-1">
          <ActionTooltip label="Start new chat" side="bottom">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleCreateThread}
            >
              <RiAddLine />
              <span>New chat</span>
            </Button>
          </ActionTooltip>
          {isMobile ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setMobileHistoryOpen(false)}
              aria-label="Close conversations sidebar"
            >
              <RiCloseLine className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      {threads.length > 3 ? (
        <div className="border-b border-sidebar-border p-2">
          <Input
            type="search"
            value={threadSearch}
            onChange={(event) => setThreadSearch(event.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="h-7 text-xs md:text-xs"
          />
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2">
        {filteredThreads.length === 0 ? (
          <div className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
            No matching conversations.
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isSelected = thread.id === activeThreadId
            const isEditing = editingThreadId === thread.id

            return (
              <div
                key={thread.id}
                className={cn(
                  'group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition-colors',
                  isSelected
                    ? 'border-border bg-background text-foreground shadow-2xs'
                    : 'border-transparent text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
                )}
              >
                {isEditing ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      commitRename()
                    }}
                    className="flex min-w-0 flex-1 items-center gap-1"
                  >
                    <Input
                      type="text"
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      onBlur={commitRename}
                      autoFocus
                      aria-label="Rename conversation"
                      className="h-6 flex-1 px-1.5 text-xs md:text-xs"
                    />
                  </form>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleSelectThread(thread.id)}
                    className="h-auto min-w-0 flex-1 items-start justify-start gap-2 px-1 py-1 text-left font-normal whitespace-normal hover:bg-transparent"
                  >
                    <RiChat3Line className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium">
                        {thread.title}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {thread.updatedAtLabel} · {thread.messages.length}{' '}
                        {thread.messages.length === 1 ? 'msg' : 'msgs'}
                      </div>
                    </div>
                  </Button>
                )}

                {!isEditing ? (
                  <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                    <ActionTooltip label="Rename chat" side="bottom">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => startRename(thread.id, thread.title)}
                        aria-label={`Rename ${thread.title}`}
                        className="size-5 text-muted-foreground hover:text-foreground"
                      >
                        <RiPencilLine />
                      </Button>
                    </ActionTooltip>
                    <ActionTooltip label="Delete chat" side="bottom">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() =>
                          handleDeleteThread(thread.id, thread.title)
                        }
                        aria-label={`Delete ${thread.title}`}
                        className="size-5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                      >
                        <RiDeleteBinLine />
                      </Button>
                    </ActionTooltip>
                  </div>
                ) : null}
              </div>
            )
          })
        )}
      </div>
    </div>
  )

  return (
    <div
      className={cn(
        'relative flex overflow-hidden border',
        isPage
          ? 'h-[calc(100svh-8.5rem)] min-h-[26rem] flex-row rounded-xl border-border bg-card text-card-foreground shadow-xs'
          : 'min-h-60 flex-1 flex-col rounded-lg border-sidebar-border bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      {isPage && !isMobile ? (
        <AnimatePresence initial={false}>
          {desktopHistoryOpen ? (
            <motion.aside
              key="ai-page-history-desktop"
              aria-label="Chat conversations sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 256, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={FAST_TRANSITION}
              className="hidden shrink-0 overflow-hidden border-r border-border md:flex"
            >
              {historySidebarContent}
            </motion.aside>
          ) : null}
        </AnimatePresence>
      ) : null}

      {isPage && isMobile ? (
        <AnimatePresence>
          {mobileHistoryOpen ? (
            <>
              <motion.div
                key="ai-page-history-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={FAST_TRANSITION}
                onClick={() => setMobileHistoryOpen(false)}
                className="absolute inset-0 z-20 bg-black/40"
              />
              <motion.aside
                key="ai-page-history-mobile"
                aria-label="Chat conversations drawer"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={FAST_TRANSITION}
                className="absolute inset-y-0 left-0 z-30 border-r border-border shadow-lg"
              >
                {historySidebarContent}
              </motion.aside>
            </>
          ) : null}
        </AnimatePresence>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div
          className={cn(
            'flex shrink-0 flex-col border-b bg-background',
            isPage
              ? 'gap-1.5 border-border px-4 py-2.5'
              : 'gap-1.5 border-sidebar-border px-2.5 py-2',
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              {isPage ? (
                <ActionTooltip
                  label={
                    isHistoryOpen
                      ? 'Collapse conversations sidebar'
                      : 'Expand conversations sidebar'
                  }
                  side="bottom"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={toggleHistorySidebar}
                    aria-expanded={isHistoryOpen}
                    aria-label="Toggle conversations sidebar"
                    className="-ml-1 shrink-0 text-muted-foreground hover:text-foreground"
                  >
                    <RiSideBarLine className="size-4" />
                  </Button>
                </ActionTooltip>
              ) : null}

              <RiSparkling2Line className="size-4 shrink-0 text-primary" />

              {isPage ? (
                <span className="truncate text-sm font-semibold sm:text-base">
                  {activeThread.title === 'New Chat'
                    ? 'Skill-Track AI'
                    : activeThread.title}
                </span>
              ) : (
                <DropdownMenu>
                  <ActionTooltip label="Switch or start conversation" side="bottom">
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="h-auto min-w-0 justify-start gap-1 px-1.5 py-0.5 text-left text-sm font-semibold hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        />
                      }
                    >
                      <span className="truncate">
                        {activeThread.title === 'New Chat'
                          ? 'Skill-Track AI'
                          : activeThread.title}
                      </span>
                      <RiArrowDownSLine className="size-3.5 shrink-0 text-muted-foreground" />
                    </DropdownMenuTrigger>
                  </ActionTooltip>
                  <DropdownMenuContent className="w-64" align="start" sideOffset={6}>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Conversations</DropdownMenuLabel>
                      <DropdownMenuItem onClick={handleCreateThread}>
                        <RiAddLine className="size-4" />
                        <span>New Chat</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      {threads.map((thread) => (
                        <DropdownMenuItem
                          key={thread.id}
                          onClick={() => handleSelectThread(thread.id)}
                          className="justify-between gap-2"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <RiChat3Line className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate text-xs font-medium">
                              {thread.title}
                            </span>
                          </div>
                          {thread.id === activeThreadId ? (
                            <RiCheckLine className="size-3.5 shrink-0 text-primary" />
                          ) : (
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {thread.messages.length}
                            </span>
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <div className="flex items-center gap-1">
              <ActionTooltip label="New chat" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size={isPage ? 'sm' : 'icon-xs'}
                  className={
                    isPage
                      ? 'text-muted-foreground hover:text-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  }
                  onClick={handleCreateThread}
                  aria-label="New chat"
                >
                  <RiAddLine className="size-3.5" />
                  {isPage ? <span className="hidden sm:inline">New Chat</span> : null}
                </Button>
              </ActionTooltip>

              <ActionTooltip label="Clear current conversation" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size={isPage ? 'icon-sm' : 'icon-xs'}
                  className={
                    isPage
                      ? 'text-muted-foreground hover:text-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  }
                  disabled={messages.length === 0 && !isActiveThinking}
                  onClick={handleReset}
                  aria-label="Clear current conversation"
                >
                  <RiRefreshLine className="size-3.5" />
                </Button>
              </ActionTooltip>

              {!isPage && activeRole === 'student' ? (
                <ActionTooltip label="Open full AI Chat page" side="bottom">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    onClick={() =>
                      handleNavigate(`${ROUTES.student.helperAi}?tab=chat`)
                    }
                    aria-label="Open full AI Chat page"
                  >
                    <RiArrowRightUpLine className="size-3.5" />
                  </Button>
                </ActionTooltip>
              ) : null}

              {!isPage ? sidebarHeaderEndSlot : null}
            </div>
          </div>

          {isPage ? (
            <p className="text-xs text-muted-foreground">
              Switch between past conversations in the sidebar or start a new
              topic. Synced live with the right AI drawer.
            </p>
          ) : onToggleAiCanSeePage ? (
            <ActionTooltip
              label={
                aiCanSeePage
                  ? 'Page remains fully editable. Click to pause AI page view and edge glow.'
                  : 'Click to let AI see the main content area.'
              }
              side="bottom"
            >
              <Button
                type="button"
                variant={aiCanSeePage ? 'outline' : 'secondary'}
                size="xs"
                aria-pressed={aiCanSeePage}
                onClick={onToggleAiCanSeePage}
                className={
                  aiCanSeePage
                    ? 'h-auto w-full justify-between gap-2 border-sky-500/30 bg-sky-500/8 px-2 py-1 text-[11px] font-medium text-foreground hover:bg-sky-500/14'
                    : 'h-auto w-full justify-between gap-2 border-border bg-muted/40 px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                }
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {aiCanSeePage ? (
                    <RiEyeLine className="size-3.5 shrink-0 text-sky-500" />
                  ) : (
                    <RiEyeOffLine className="size-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {aiCanSeePage
                      ? `AI can see ${pageTitle}`
                      : 'AI page view paused'}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {aiCanSeePage ? 'Turn off' : 'Turn on'}
                </span>
              </Button>
            </ActionTooltip>
          ) : (
            <div className="text-[11px] font-medium text-muted-foreground">
              AI can see {pageTitle}
            </div>
          )}
        </div>

        <div
          className={cn(
            'flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto',
            isPage ? 'bg-muted/15 p-4' : 'p-2.5',
          )}
        >
          {messages.length === 0 && !isActiveThinking ? (
            <div className="flex flex-col gap-3">
              <div className="rounded-lg border border-sidebar-border bg-background p-3.5 text-card-foreground">
                <p className="text-sm font-medium">Ask anything</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Get help with missing skills, next course picks, resume ATS
                  improvements, or workflows.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex h-7 items-center px-1 text-xs font-medium text-muted-foreground">
                  Suggested prompts
                </div>
                <div
                  className={cn(
                    'grid gap-1.5',
                    isPage ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
                  )}
                >
                  {suggestedPrompts.map((item) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ x: isPage ? 0 : 2, y: isPage ? -1 : 0 }}
                      whileTap={{ scale: 0.99 }}
                      transition={FAST_TRANSITION}
                      onClick={() => handleSend(item.prompt)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg p-2.5 text-left transition-colors',
                        isPage
                          ? 'border bg-background hover:bg-muted/60'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      )}
                    >
                      <RiLightbulbLine className="size-4 shrink-0 text-primary" />
                      <span className="line-clamp-2 text-xs font-medium leading-snug">
                        {item.label}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <MessageGroup className={isPage ? 'gap-4' : 'gap-3'}>
              <AnimatePresence initial={false}>
                {messages.map((message) =>
                  message.role === 'user' ? (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={FAST_TRANSITION}
                    >
                      <Message align="end">
                        <MessageAvatar className="size-6 min-w-6 bg-sidebar-accent text-sidebar-accent-foreground group-has-data-[slot=message-footer]/message:-translate-y-6">
                          <RiUserLine className="size-3.5" />
                        </MessageAvatar>
                        <MessageContent className="gap-1.5">
                          <div
                            data-slot="message-bubble"
                            className={cn(
                              'rounded-2xl rounded-br-sm bg-sidebar-primary px-3 py-2 text-xs leading-relaxed text-sidebar-primary-foreground',
                              isPage ? 'max-w-[78%] sm:text-sm' : 'max-w-[90%]',
                            )}
                          >
                            {message.content}
                          </div>
                          <MessageFooter className="h-4.5 px-1 text-[10px]">
                            <span>{message.createdAt}</span>
                          </MessageFooter>
                        </MessageContent>
                      </Message>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={FAST_TRANSITION}
                    >
                      <Message align="start">
                        <MessageAvatar className="size-6 min-w-6 bg-primary/15 text-primary group-has-data-[slot=message-footer]/message:-translate-y-6">
                          <RiSparkling2Line className="size-3.5" />
                        </MessageAvatar>
                        <MessageContent className="gap-1.5">
                          <MessageHeader className="px-1 text-[11px]">
                            <span>Skill-Track AI</span>
                          </MessageHeader>
                          <div
                            data-slot="message-bubble"
                            className={cn(
                              'flex flex-col gap-2 rounded-2xl rounded-bl-sm border border-sidebar-border bg-background p-3 text-card-foreground',
                              isPage
                                ? 'max-w-[84%] text-xs sm:text-sm'
                                : 'text-xs',
                            )}
                          >
                            <p className="whitespace-pre-line leading-relaxed">
                              {message.content}
                            </p>

                            {message.highlights &&
                            message.highlights.length > 0 ? (
                              <p className="text-[11px] font-medium text-muted-foreground">
                                Topics: {message.highlights.join(', ')}
                              </p>
                            ) : null}

                            {message.actions && message.actions.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {message.actions.map((action) => (
                                  <Button
                                    key={action.route + action.label}
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    onClick={() => handleNavigate(action.route)}
                                  >
                                    {action.label}
                                    <RiArrowRightUpLine />
                                  </Button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                          <MessageFooter className="h-4.5 justify-between px-1 text-[10px]">
                            <span>{message.createdAt}</span>
                            <ActionTooltip label="Copy AI response">
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => handleCopyMessage(message)}
                                className="h-4.5 gap-1 rounded px-1 py-0 text-[10px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                              >
                                {copiedMsgId === message.id ? (
                                  <RiCheckLine className="size-3" />
                                ) : (
                                  <RiFileCopyLine className="size-3" />
                                )}
                                <span>
                                  {copiedMsgId === message.id
                                    ? 'Copied'
                                    : 'Copy'}
                                </span>
                              </Button>
                            </ActionTooltip>
                          </MessageFooter>
                        </MessageContent>
                      </Message>
                    </motion.div>
                  ),
                )}
              </AnimatePresence>

              {isActiveThinking ? (
                <motion.div
                  role="status"
                  aria-label="AI Assistant is thinking"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={FAST_TRANSITION}
                >
                  <Message align="start">
                    <MessageAvatar className="size-6 min-w-6 bg-primary/15 text-primary">
                      <RiSparkling2Line className="size-3.5 animate-pulse" />
                    </MessageAvatar>
                    <MessageContent className="gap-1.5">
                      <div
                        data-slot="message-bubble"
                        className="flex flex-col gap-2 rounded-2xl rounded-bl-sm border border-sidebar-border bg-background p-3"
                      >
                        <span className="text-xs font-medium text-muted-foreground">
                          Thinking...
                        </span>
                        <Skeleton className="h-3 w-5/6" />
                        <Skeleton className="h-3 w-4/6" />
                      </div>
                    </MessageContent>
                  </Message>
                </motion.div>
              ) : null}
              <div ref={bottomAnchorRef} />
            </MessageGroup>
          )}
        </div>

        <form
          onSubmit={handleFormSubmit}
          className={cn(
            'flex shrink-0 items-center gap-2 border-t bg-background',
            isPage ? 'border-border p-3' : 'border-sidebar-border p-2',
          )}
        >
          <Input
            type="text"
            value={promptInput}
            onChange={(event) => setPromptInput(event.target.value)}
            placeholder={
              aiCanSeePage && !isPage
                ? `Message Skill-Track AI about ${pageTitle.toLowerCase()}...`
                : 'Message Skill-Track AI...'
            }
            aria-label="Message Skill-Track AI"
            className={cn(
              'flex-1',
              isPage ? 'h-9 text-sm' : 'h-8 text-xs md:text-xs',
            )}
          />
          <ActionTooltip label="Send message (Enter)" side="top">
            <Button
              type="submit"
              size={isPage ? 'icon-lg' : 'icon'}
              disabled={!promptInput.trim() || isAnyThinking}
              aria-label="Send message to AI assistant"
            >
              <RiSendPlaneFill />
            </Button>
          </ActionTooltip>
        </form>
      </div>
    </div>
  )
}
