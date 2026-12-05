"use client"

import { UsersIcon } from "lucide-react"
import { useState } from "react"

import {
  AdminLoad,
  FilterChips,
  matches,
  SearchBox,
  shortDate,
  TableCard,
} from "@/components/admin/admin-ui"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { setSuspended } from "@/lib/admin-actions"
import type { User } from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"
import { useHS } from "@/lib/hs-store"

type Filter = "all" | "customer" | "provider" | "suspended"
const ROLE = { customer: "Customer", provider: "Pro", admin: "Admin" } as const

/** Admin: every account. Suspend blocks login (with a confirm); Restore lets them back in. */
export function Users() {
  const users = useAuth((s) => s.users)
  const sessionId = useAuth((s) => s.sessionId)
  const bookings = useHS((s) => s.bookings)
  const providers = useHS((s) => s.providers)
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [suspending, setSuspending] = useState<User | null>(null)

  const jobs = (u: User) =>
    u.role === "provider"
      ? (providers.find((p) => p.id === u.providerId)?.jobsDone ?? 0)
      : u.role === "customer"
        ? bookings.filter(
            (b) => b.customerId === u.id || b.customerName === u.name
          ).length
        : null
  const searched = users.filter((u) => matches(q, u.name, u.email, u.postal))
  const test: Record<Filter, (u: User) => boolean> = {
    all: () => true,
    customer: (u) => u.role === "customer",
    provider: (u) => u.role === "provider",
    suspended: (u) => !!u.suspended,
  }
  const rows = searched
    .filter(test[filter])
    .sort(
      (a, b) =>
        Number(!!b.suspended) - Number(!!a.suspended) ||
        b.createdAt.localeCompare(a.createdAt)
    )

  function restore(u: User) {
    setSuspended(u.id, false)
    toast.add({
      type: "success",
      title: `${u.name} restored`,
      description: "They can log in again.",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Users"
        description="Customers and pros with a HomeHelp account. Suspend anyone who breaks the rules."
      />
      <AdminLoad label="Loading users">
        {() => (
          <>
            <div className="flex flex-col gap-3">
              <SearchBox
                value={q}
                onChange={setQ}
                label="Search name, email or postal code"
              />
              <FilterChips
                label="Filter accounts"
                value={filter}
                onChange={setFilter}
                options={[
                  { id: "all", label: "All", count: searched.length },
                  {
                    id: "customer",
                    label: "Customers",
                    count: searched.filter(test.customer).length,
                  },
                  {
                    id: "provider",
                    label: "Pros",
                    count: searched.filter(test.provider).length,
                  },
                  {
                    id: "suspended",
                    label: "Suspended",
                    count: searched.filter(test.suspended).length,
                  },
                ]}
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState
                icon={UsersIcon}
                title="No accounts match"
                description="Try another search or filter."
                className="rounded-xl border border-dashed py-12"
              />
            ) : (
              <TableCard>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="ps-4">Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Jobs</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pe-4 text-right">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="ps-4">
                          <div className="font-medium">{u.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {u.email}
                          </div>
                        </TableCell>
                        <TableCell>{ROLE[u.role]}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {shortDate(u.createdAt)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {jobs(u) ?? "—"}
                        </TableCell>
                        <TableCell>
                          {u.suspended ? (
                            <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                              Suspended
                            </span>
                          ) : (
                            <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                              Active
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="pe-4 text-right">
                          {u.role === "admin" ||
                          u.id === sessionId ? null : u.suspended ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => restore(u)}
                              aria-label={`Restore ${u.name}`}
                            >
                              Restore
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive"
                              onClick={() => setSuspending(u)}
                              aria-label={`Suspend ${u.name}`}
                            >
                              Suspend
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableCard>
            )}
          </>
        )}
      </AdminLoad>

      {/* Controlled: AlertDialogAction doesn't close the dialog by itself. */}
      <AlertDialog
        open={!!suspending}
        onOpenChange={(o) => !o && setSuspending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Suspend {suspending?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They&apos;re logged out and can&apos;t log in until you restore
              them.
              {suspending?.role === "provider" &&
                " Their profile is hidden from customers too."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!suspending) return
                setSuspended(suspending.id, true)
                toast.add({
                  type: "success",
                  title: `${suspending.name} suspended`,
                  description: "You can restore them any time from this page.",
                })
                setSuspending(null)
              }}
            >
              Suspend account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
