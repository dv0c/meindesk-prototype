"use client"
import React from "react"
import { Website } from "../prototype/sdk"
import type { ComponentRegistry } from "../prototype/Registry"
export const registry: ComponentRegistry = {
  "Newsletter@1": ({ label }) => (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        alert("Example only. Connect your newsletter service.")
      }}
    >
      <input required aria-label="Email" type="email" />
      <button>{typeof label === "string" ? label : "Subscribe"}</button>
    </form>
  ),
}
export function Renderer(props: Omit<React.ComponentProps<typeof Website>, "registry">) {
  return <Website {...props} registry={registry} />
}
