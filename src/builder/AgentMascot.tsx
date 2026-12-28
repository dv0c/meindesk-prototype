import "./agent-motion.css"

export function AgentMascot({
  busy = false,
  review = false,
  done = false,
}: {
  busy?: boolean
  review?: boolean
  done?: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className="md-bot"
      data-mood={review ? "review" : busy ? "working" : done ? "done" : "idle"}
    >
      <i className="bot-float">
        <i className="bot-head">
          <i className="bot-antenna" />
          <i className="bot-shell" />
          <i className="bot-visor">
            <i className="bot-eyes" />
          </i>
        </i>
      </i>
    </span>
  )
}

export function AgentProgress({ status, waiting = false }: { status: string; waiting?: boolean }) {
  const thinking = /^(Step \d+ · Checking|Working on your request|Checking the next step)/.test(status)
  return (
    <div className="agent-progress" role="status" data-waiting={waiting}>
      {!waiting && (
        <span className="agent-pulse" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      <span key={status}>
        {thinking ? "Thinking" : status}
        {thinking && status.startsWith("Step ") && <small> · {status}</small>}
      </span>
    </div>
  )
}
