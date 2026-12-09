import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RiArrowDownSLine, RiArrowRightSLine } from '@remixicon/react'
import { Link, useLocation } from 'react-router-dom'

import { ActionTooltip } from '@/components/shared/ActionTooltip'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { FAST_TRANSITION } from '@/lib/motion'

export interface NavMainSubItem {
  title: string
  url: string
}

export interface NavMainItem {
  title: string
  url: string
  icon?: ReactNode
  subItems?: NavMainSubItem[]
}

export function NavMain({
  items,
  label,
}: {
  items: NavMainItem[]
  label?: string
}) {
  const { pathname, search } = useLocation()
  const { isMobile, setOpenMobile, state } = useSidebar()
  const [menuState, setMenuState] = useState<{
    route: string
    openUrl: string | null
  }>(() => ({
    route: pathname,
    openUrl: pathname,
  }))

  const activeOpenMenuUrl =
    menuState.route === pathname ? menuState.openUrl : pathname
  const activeTabParam = new URLSearchParams(search).get('tab')

  const toggleMenu = (url: string) => {
    setMenuState({
      route: pathname,
      openUrl: activeOpenMenuUrl === url ? null : url,
    })
  }

  return (
    <SidebarGroup>
      {label ? <SidebarGroupLabel>{label}</SidebarGroupLabel> : null}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const isParentActive = pathname === item.url
            const hasSubItems = Boolean(item.subItems && item.subItems.length > 0)
            const isOpen = hasSubItems && activeOpenMenuUrl === item.url

            return (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton
                  isActive={isParentActive}
                  tooltip={item.title}
                  render={<Link to={item.url} />}
                  onClick={(event) => {
                    if (
                      isParentActive &&
                      hasSubItems &&
                      (state === 'expanded' || isMobile)
                    ) {
                      event.preventDefault()
                      toggleMenu(item.url)
                      return
                    }
                    setMenuState({
                      route: item.url,
                      openUrl: item.url,
                    })
                    if (isMobile) {
                      setOpenMobile(false)
                    }
                  }}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </SidebarMenuButton>

                {hasSubItems ? (
                  <>
                    <ActionTooltip
                      label={
                        isOpen
                          ? `Collapse ${item.title}`
                          : `Expand ${item.title}`
                      }
                      side="right"
                    >
                      <SidebarMenuAction
                        aria-label={`Toggle ${item.title} submenu`}
                        aria-expanded={isOpen}
                        onClick={(event) => {
                          event.preventDefault()
                          toggleMenu(item.url)
                        }}
                      >
                        {isOpen ? <RiArrowDownSLine /> : <RiArrowRightSLine />}
                      </SidebarMenuAction>
                    </ActionTooltip>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={FAST_TRANSITION}
                          className="overflow-hidden"
                        >
                          <SidebarMenuSub>
                            {item.subItems?.map((subItem, index) => {
                              const subTabParam = subItem.url.includes('?tab=')
                                ? subItem.url.split('?tab=')[1]
                                : null
                              const isSubActive =
                                isParentActive &&
                                (subTabParam === activeTabParam ||
                                  (!activeTabParam && index === 0))

                              return (
                                <SidebarMenuSubItem key={subItem.url}>
                                  <SidebarMenuSubButton
                                    isActive={isSubActive}
                                    render={<Link to={subItem.url} />}
                                    onClick={() => {
                                      if (isMobile) {
                                        setOpenMobile(false)
                                      }
                                    }}
                                  >
                                    <span>{subItem.title}</span>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              )
                            })}
                          </SidebarMenuSub>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </>
                ) : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
