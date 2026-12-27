import { toast } from "sonner"
import type { TourId, TourUpdate } from "./tourProgress"

const url = "/api/studio/tours"
const writes = new Map<TourId, Promise<void>>()
// Guests have no account. Never persist their demo activity on the device.
const guest = new Map<TourId, TourUpdate | undefined>()

export async function loadTour(area: TourId) {
  await writes.get(area)
  const response = await fetch(url + "?area=" + area, { cache: "no-store" })
  if ((response.status === 204 || response.status === 401) && area.startsWith("demo-")) {
    if (!guest.has(area)) guest.set(area, undefined)
    return guest.get(area)
  }
  guest.delete(area)
  if (!response.ok) throw Error("Tour unavailable")
  return (await response.json()) as Pick<TourUpdate, "step" | "state"> | null
}

export function recordTour(area: TourId, step: number, state: TourUpdate["state"], el: boolean) {
  const update = { area, step, state }
  const send = async () => {
    if (guest.has(area)) {
      guest.set(area, update)
      return
    }
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
      keepalive: true,
    })
    if (response.status === 401 && area.startsWith("demo-")) {
      guest.set(area, update)
      return
    }
    if (!response.ok) throw Error("Tour save failed")
  }
  const pending = (writes.get(area) ?? Promise.resolve()).then(send).catch(() => {
    toast.error(
      el ? "Δεν αποθηκεύτηκε η πρόοδος της ξενάγησης." : "Tour progress could not be saved.",
      { id: "tour-save-" + area },
    )
  })
  writes.set(area, pending)
  return pending
}
