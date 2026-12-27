"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { removeMember } from "@/lib/actions/team-actions"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

export function MemberAccess({
  siteId,
  member,
  name,
}: {
  siteId: string
  member: string
  name: string
}) {
  const router = useRouter()
  const [confirm, ask] = useState(false)
  const [busy, wait] = useState(false)
  if (!confirm)
    return (
      <Button variant="outline" size="sm" onClick={() => ask(true)}>
        Remove
      </Button>
    )
  return (
    <div className="ws-id">
      <span>Remove {name}?</span>
      <Button size="sm" disabled={busy} onClick={() => ask(false)} variant="outline">
        Cancel
      </Button>
      <Button
        size="sm"
        variant="destructive"
        disabled={busy}
        onClick={async () => {
          wait(true)
          try {
            const result = await removeMember(siteId, member)
            if (!result.success) toast.error(result.error)
            else {
              toast.success("Member removed")
              router.refresh()
            }
          } catch {
            toast.error("Could not remove this member.")
          } finally {
            wait(false)
            ask(false)
          }
        }}
      >
        Confirm
      </Button>
    </div>
  )
}
