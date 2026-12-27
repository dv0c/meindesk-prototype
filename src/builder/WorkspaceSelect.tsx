"use client"

import * as Select from "@radix-ui/react-select"
import { Check, ChevronDown } from "lucide-react"
import "./workspace-select.css"
import { useText, usePreferences } from "./Preferences"

export function WorkspaceSelect({
  label,
  value,
  options,
  change,
  disabled,
  icon,
}: {
  label: string
  value: string
  options: Record<string, string>
  change: (key: string) => void
  disabled?: boolean
  icon?: (id: string) => React.ReactNode
}) {
  const t = useText()
  const { dark } = usePreferences()
  return (
    <Select.Root value={value} onValueChange={change} disabled={disabled}>
      <Select.Trigger aria-label={t(label)} className="ws-choice">
        {icon?.(value)}
        <Select.Value />
        <Select.Icon>
          <ChevronDown />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className={icon ? "ws-options fr-options" : "ws-options"}
          data-mode={dark ? "dark" : "light"}
          position="popper"
          sideOffset={6}
          align="end"
          collisionPadding={10}
        >
          <Select.Viewport>
            {Object.entries(options).map(([id, text]) => (
              <Select.Item key={id} value={id} className="ws-option">
                {icon?.(id)}
                <Select.ItemText>{t(text)}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
