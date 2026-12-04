"use client"

import { BellIcon, CreditCardIcon, LayoutDashboardIcon, LogOutIcon, UserIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { initials } from "@/kit/shell/nav-user"
import { homeFor, type User } from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"

export const HOME_LABEL = { customer: "My jobs", provider: "Pro dashboard", admin: "Admin panel" } as const

/** Avatar button for a signed-in user: their name, a link to their area, and Log out. */
export function UserMenu({ user }: { user: User }) {
  const router = useRouter()
  const logout = useAuth((s) => s.logout)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" className="rounded-full" aria-label={`Account menu for ${user.name}`} />}>
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate font-medium text-foreground">{user.name}</span>
            <span className="block truncate text-xs">{user.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={homeFor(user.role)} />}>
            <LayoutDashboardIcon /> {HOME_LABEL[user.role]}
          </DropdownMenuItem>
          {user.role === "customer" && (
            <>
              <DropdownMenuItem render={<Link href="/billing" />}>
                <CreditCardIcon /> Billing
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/notifications" />}>
                <BellIcon /> Notifications
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/account" />}>
                <UserIcon /> Account
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => {
              logout()
              router.push("/")
            }}
          >
            <LogOutIcon /> Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
