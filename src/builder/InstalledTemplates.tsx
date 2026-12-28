import { useMarketTemplates } from "./useMarketTemplates"
import { type MarketTemplate } from "./marketTemplate"
import { useState } from "react"
import { starters } from "./starters"
import { useInstallations } from "./useInstallations"
import { BuilderSelect } from "./BuilderSelect"
export function InstalledTemplates({
  add,
}: {
  add: (name: string, template?: MarketTemplate) => void
}) {
  const { ids } = useInstallations()
  const { rows } = useMarketTemplates(
    ids.some((id) => id.startsWith("community:")),
    "",
    true,
  )
  const templates = [
    ...starters
      .filter((name) => ids.includes("template:" + name))
      .map((name) => ({ id: name, name, template: undefined })),
    ...rows.filter((r) => ids.includes(r.id)).map((r) => ({ ...r, name: r.template.name })),
  ]
  const [selected, choose] = useState("")
  const current = templates.find((t) => t.id === selected) || templates[0]
  if (!current) return null
  const { name } = current
  return (
    <section className="installed-pages">
      <strong>Installed templates</strong>
      <BuilderSelect
        aria-label="Installed template"
        value={current.id}
        onChange={(e) => choose(e.target.value)}
      >
        {templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </BuilderSelect>
      <small>
        Adds draft pages and sample content. Keeps your homepage, styles and navigation.
      </small>
      <button onClick={() => add(name, current.template)}>Add {name} pages</button>
    </section>
  )
}
