export function PrototypeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-label="Prototype"
      className="prototype-display"
      style={{
        display: "inline-block",
        fontSize: compact ? "1.45em" : 30,
        fontWeight: 400,
        lineHeight: 1,
        letterSpacing: ".015em",
        color: "inherit",
      }}
    >
      <span style={{ color: "#ff6900" }}>P</span>
      {!compact && "ROTOTYPE"}
    </span>
  )
}
