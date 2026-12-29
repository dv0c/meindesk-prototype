"use client"
import { Ui, useText } from "@/builder/Preferences"

import { useSession } from "next-auth/react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { toast } from "sonner"
import { toggleDeveloperMode } from "@/lib/actions/user-actions"
import { Loader2 } from "lucide-react"

export function DeveloperModeToggle({ initialValue }: { initialValue: boolean }) {
  const t = useText()
  const { update } = useSession()
  const [enabled, setEnabled] = useState(initialValue)
  const [loading, setLoading] = useState(false)

  const handleToggle = async (checked: boolean) => {
    setEnabled(checked)
    setLoading(true)
    try {
      await toggleDeveloperMode(checked)
      await update({})
      toast.success(t(checked ? "Developer mode enabled" : "Developer mode disabled"))
    } catch (error) {
      setEnabled(!checked) // Revert
      toast.error(t("Failed to update setting"))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-between space-x-2">
      <div className="flex flex-col space-y-1">
        <Label htmlFor="developer-mode" className="text-base font-medium">
          <Ui text="Developer Mode" />
        </Label>
        <div className="text-sm text-muted-foreground">
          <Ui text="Show document IDs alongside page and article paths in website overviews." />
          {loading && <Loader2 className="inline ml-2 h-3 w-3 animate-spin" />}
        </div>
      </div>
      <Switch id="developer-mode" checked={enabled} onCheckedChange={handleToggle} disabled={loading} />
    </div>
  )
}
