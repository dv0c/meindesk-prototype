import { ChevronDown, FileText, Layers3, Smartphone } from "lucide-react"
import type { plan } from "./agentPlan"
import { useText } from "./Preferences"
import { VectorIcon } from "./VectorIcon"
import { find } from "./model"

export function ReviewSummary({ proposal }: { proposal: ReturnType<typeof plan> }) {
  const t = useText()
  const { docs, navigation, market } = proposal
  const bar = navigation && navigation.pages
    .map(id => find(docs[id].nodes, navigation.id))
    .find(Boolean)
  const Icon = navigation ? Smartphone : Layers3
  return (
    <>
      <div className="agent-review-heading">
        <span><Icon aria-hidden /></span>
        <strong>{market ? "Marketplace · Public template" : t("Review changes")}</strong>
      </div>
      {navigation && bar ? (
        <div className="agent-review-nav">
          <div className="agent-review-icons">
            {bar.children.map(item => (
              <div key={item.id} title={item.p.label}>
                <span aria-hidden><VectorIcon p={item.children[0].p} /></span>
                <span>{item.p.label}</span>
              </div>
            ))}
          </div>
          <details>
            <summary>
              {t("Mobile navigation")}
              <span>{navigation.pages.length} {t("pages")}</span>
              <ChevronDown aria-hidden />
            </summary>
            <ul>
              {navigation.pages.map(id => (
                <li key={id}><FileText aria-hidden />{docs[id].title}</li>
              ))}
            </ul>
          </details>
        </div>
      ) : null}
    </>
  )
}
