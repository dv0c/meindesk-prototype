import { useState } from "react"
import * as Menu from "@radix-ui/react-dropdown-menu"
import { SiGooglegemini, SiOpenai } from "react-icons/si"
import { Check, ChevronDown, KeyRound, SlidersHorizontal } from "lucide-react"
import { agentModels } from "../lib/agent-models"

type Provider = keyof typeof agentModels
const catalog = {
  openai: [
    [agentModels.openai, "GPT-4.1 mini", "Fast"],
    ["gpt-4.1", "GPT-4.1", "General"],
    ["gpt-5-mini", "GPT-5 mini", "Reasoning"],
  ],
  gemini: [
    [agentModels.gemini, "Gemini 3.5 Flash-Lite", "Light"],
    ["gemini-3.6-flash", "Gemini 3.6 Flash", "Balanced"],
    ["gemini-3.8-flash", "Gemini 3.8 Flash", "Advanced"],
  ],
} as const

function Brand({ provider }: { provider: Provider }) {
  return provider === "openai" ? (
    <SiOpenai aria-hidden />
  ) : (
    <SiGooglegemini aria-hidden color="#91b7ff" />
  )
}

export function ModelButton({
  provider,
  model,
  select,
  busy = false,
  settings,
  connected = true,
}: {
  provider: Provider
  model: string
  select: (provider: Provider, id: string) => void
  busy?: boolean
  settings?: () => void
  connected?: boolean
}) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [custom, setCustom] = useState(false)
  const name = catalog[provider].find(([id]) => id === model)?.[1]
  if (!connected)
    return (
      <button type="button" className="agent-model" disabled={busy} onClick={settings}>
        <KeyRound /> Connect AI
      </button>
    )
  return (
    <>
      <Menu.Root modal={false}>
        <Menu.Trigger asChild>
          <button
            type="button"
            ref={(el) => {
              if (el) setHost(el.closest<HTMLElement>(".agent-studio, dialog"))
            }}
            disabled={busy}
            className="agent-model"
            title={model}
            aria-label={"Choose model, " + (name || model)}
          >
            <Brand provider={provider} />
            <span>{name || model || "Custom model"}</span>
            <ChevronDown />
          </button>
        </Menu.Trigger>
        {host && (
          <Menu.Portal container={host}>
            <Menu.Content
              className="agent-model-list"
              side={settings ? "top" : "bottom"}
              align="start"
              sideOffset={7}
              collisionPadding={12}
              onCloseAutoFocus={(e) => {
                if (settings && host.querySelector(".agent-config")) e.preventDefault()
              }}
            >
              {(["openai", "gemini"] as const).map((group) => (
                <Menu.Group key={group}>
                  <Menu.Label>{group === "openai" ? "OpenAI" : "Google Gemini"}</Menu.Label>
                  {catalog[group].map(([id, label, hint]) => (
                    <Menu.CheckboxItem
                      key={id}
                      checked={provider === group && model === id}
                      onSelect={() => {
                        setCustom(false)
                        select(group, id)
                      }}
                    >
                      <Brand provider={group} />
                      {label}
                      <small>{hint}</small>
                      <Menu.ItemIndicator>
                        <Check />
                      </Menu.ItemIndicator>
                    </Menu.CheckboxItem>
                  ))}
                </Menu.Group>
              ))}
              <Menu.Separator />
              {settings ? (
                <Menu.Item onSelect={settings}>
                  <KeyRound />
                  API settings
                </Menu.Item>
              ) : (
                <Menu.Item
                  onSelect={() => {
                    setCustom(true)
                    select(provider, "")
                  }}
                >
                  <SlidersHorizontal />
                  Custom model ID
                </Menu.Item>
              )}
            </Menu.Content>
          </Menu.Portal>
        )}
      </Menu.Root>
      {!settings && (custom || !name) && (
        <input
          aria-label="Custom model ID"
          required
          placeholder="Model ID"
          value={model}
          onChange={(e) => select(provider, e.target.value)}
        />
      )}
    </>
  )
}
