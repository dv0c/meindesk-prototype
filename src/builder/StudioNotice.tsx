"use client"

import { useEffect, useId, useLayoutEffect, useRef } from "react"
import { toast } from "sonner"
import { Download, RotateCw, Undo2 } from "lucide-react"

type Props = {
  title: string
  message: string
  dismiss: () => void
  retry?: () => void
  download?: () => void
  undo?: () => void
  review?: () => void
  busy?: boolean
  retrying?: boolean
}

// Keep action callbacks current without replaying the animation on each edit.
export function StudioNotice(props: Props) {
  const id = useId()
  const latest = useRef(props)
  useLayoutEffect(() => {
    latest.current = props
  })
  const { title, message, busy, retrying } = props
  const retry = !!props.retry
  const undo = !!props.undo
  const review = !!props.review
  useEffect(
    () => () => {
      toast.dismiss(id)
    },
    [id],
  )
  useEffect(() => {
    const show = undo ? toast.info : toast.error
    const timer = setTimeout(
      () =>
        show(title, {
          id,
          duration: retry || undo ? Infinity : 6500,
          className: undo ? "ps-removed" : "studio-issue",
          onDismiss: () => latest.current.dismiss(),
          onAutoClose: () => latest.current.dismiss(),
          description: (
            <>
              {message}
              {retry && (
                <div className="notice-actions ms-error-actions">
                  <button disabled={busy || retrying} onClick={() => latest.current.retry?.()}>
                    <RotateCw />
                    {retrying ? "Retrying…" : "Retry save"}
                  </button>
                  <button onClick={() => latest.current.download?.()}>
                    <Download />
                    Download draft
                  </button>
                </div>
              )}
              {undo && (
                <div className="notice-actions">
                  <button onClick={() => latest.current.undo?.()}>
                    <Undo2 />
                    Undo
                  </button>
                  {review && (
                    <button disabled={busy} onClick={() => latest.current.review?.()}>
                      Review removal
                    </button>
                  )}
                </div>
              )}
            </>
          ),
        }),
      0,
    )
    return () => clearTimeout(timer)
  }, [id, title, message, retry, undo, review, busy, retrying])
  return null
}
