import { cleanTrackingId } from "@/lib/analytics/tracking"

export function TrackingField({
  value,
  set,
  form,
}: {
  value?: string
  set: (id: string) => void
  form: boolean
}) {
  return (
    <>
      <label className="ms-field">
        <span>Tracking ID</span>
        <input
          aria-label="Tracking ID"
          placeholder={form ? "contact-form" : "hero-cta"}
          maxLength={64}
          autoComplete="off"
          spellCheck={false}
          value={value || ""}
          onChange={(e) => set(cleanTrackingId(e.target.value))}
        />
      </label>
      <small>
        {form ? "Successful submissions" : "Button clicks"} · Use this ID in Funnels and A/B tests.
        Matching IDs share a goal.
      </small>
    </>
  )
}
