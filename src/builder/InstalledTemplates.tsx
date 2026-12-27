import { useState } from "react"
import { starters } from "./starters"
import { useInstallations } from "./useInstallations"
import { BuilderSelect } from "./BuilderSelect"
export function InstalledTemplates({ add }: { add: (name: string) => void }) {
  const { ids } = useInstallations()
  const templates = starters.filter((name) => ids.includes("template:" + name))
  const [selected, choose] = useState("")
  const name = templates.includes(selected) ? selected : templates[0]
  if (!name) return null
  return (
    <section className="installed-pages">
      <strong>Installed templates</strong>
      <BuilderSelect
        aria-label="Installed template"
        value={name}
        onChange={(e) => choose(e.target.value)}
      >
        {templates.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </BuilderSelect>
      <small>
        Adds draft pages and sample content. Keeps your homepage, styles and navigation.
      </small>
      <button onClick={() => add(name)}>Add {name} pages</button>
    </section>
  )
}
