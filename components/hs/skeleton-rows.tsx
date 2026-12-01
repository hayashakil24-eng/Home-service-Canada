import { Skeleton } from "@/components/ui/skeleton"
import { TableCell, TableRow } from "@/components/ui/table"

/** Placeholder table rows while data loads, so the table never flashes empty. */
export function SkeletonRows({ cols, rows = 4 }: { cols: number; rows?: number }) {
  return Array.from({ length: rows }, (_, r) => (
    <TableRow key={r} aria-hidden>
      {Array.from({ length: cols }, (_, c) => (
        <TableCell key={c}>
          <Skeleton className="h-5 w-full max-w-32" />
        </TableCell>
      ))}
    </TableRow>
  ))
}
