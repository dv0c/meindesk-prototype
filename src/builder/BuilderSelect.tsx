"use client"

import * as Menu from "@radix-ui/react-dropdown-menu"
import { Check, ChevronDown } from "lucide-react"
import { Children, isValidElement, useRef, useState, type ReactNode } from "react"
import "./builder-select.css"

type Props = {
  "aria-label": string
  value: string
  onChange: (event: { target: { value: string } }) => void
  children: ReactNode
  name?: string
}

export function BuilderSelect({ children, value, onChange, name, "aria-label": label }: Props) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const [dark, setDark] = useState(false)
  const options = Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ value?: string; children: ReactNode }>(child)) return []
    const text = Children.toArray(child.props.children).join("")
    return [{ text, key: child.props.value ?? text }]
  })
  const current = options.find((o) => o.key === value) ?? options[0]
  return (
    <Menu.Root
      modal={false}
      onOpenChange={(open) => {
        if (!open) return
        setDialog(trigger.current?.closest("dialog") ?? null)
        setDark(!!trigger.current?.closest(".fr, .pv, .catalog-bar, .fx-panel, .agent-studio, .sd-dark, [data-mode=dark]"))
      }}
    >
      {name && <input type="hidden" name={name} value={value} />}
      <Menu.Trigger
        ref={trigger}
        className="bd-choice"
        aria-label={label + " · " + (current?.text || "Select…")}
        disabled={!options.length}
      >
        <span>{current?.text || "Select…"}</span>
        <ChevronDown />
      </Menu.Trigger>
      <Menu.Portal container={dialog}>
        <Menu.Content
          className="bd-list"
          data-dark={dark}
          align="start"
          sideOffset={5}
          collisionPadding={8}
          onKeyDown={(e) => e.stopPropagation()}
          aria-label={label + " · " + (current?.text || "Select…")}
        >
          <Menu.RadioGroup
            value={current?.key}
            onValueChange={(key) => onChange({ target: { value: key } })}
          >
            {options.map(({ text, key }) => (
              <Menu.RadioItem
                key={key}
                value={key}
                textValue={text}
                className="bd-option"
                data-value={key}
              >
                {text || "None"}
                <Menu.ItemIndicator>
                  <Check size={14} />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
