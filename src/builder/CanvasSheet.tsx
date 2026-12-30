import type {GuideField} from "./guideLayout"
import Reader from "@/app/prototype/docs/Reader"
import { memo, useLayoutEffect, useMemo, useRef, type ComponentProps } from "react"
import { Sheet } from "./view"

const Content = memo(Sheet)
type Actions = Required<Pick<ComponentProps<typeof Sheet>,
  "restoreCard" | "addPanel" | "openInsertAt" | "open" | "edit" | "labelLink" | "drag" | "drop" | "select"
>>

// Camera updates belong to the board wrapper. Keep the document tree mounted
// with stable handlers that always dispatch to the latest committed editor.
export function CanvasSheet({ actions, onLayout, ...view }: ComponentProps<typeof Sheet> & { actions: Actions; onLayout?: (field: GuideField) => void }) {
  const handlers = useRef(actions)
  useLayoutEffect(() => { handlers.current = actions })
  const stable = useMemo<Actions>(() => ({
    restoreCard: (...args) => handlers.current.restoreCard(...args),
    addPanel: (...args) => handlers.current.addPanel(...args),
    openInsertAt: (...args) => handlers.current.openInsertAt(...args),
    open: (...args) => handlers.current.open(...args),
    edit: (...args) => handlers.current.edit(...args),
    labelLink: (...args) => handlers.current.labelLink(...args),
    drag: (...args) => handlers.current.drag(...args),
    drop: (...args) => handlers.current.drop(...args),
    select: (...args) => handlers.current.select(...args),
  }), [])
  const content=<Content {...view} {...stable} />
  return view.page.data.guideLayout!=="blocks" && view.page.data.apiDocs==="yes"&& !view.isolatedBlock && !view.editOverlay
    ? <Reader onLayout={view.design ? onLayout : undefined} docs={view.docs} pageId={view.page.id} id={view.siteId} onJump={view.design?stable.select:undefined} selected={view.selected}>{content}</Reader>
    : content
}
