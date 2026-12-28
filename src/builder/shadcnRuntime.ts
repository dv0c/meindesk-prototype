import React from "react"
import {Slot} from "@radix-ui/react-slot"
import { readOptions, typedProps } from "./shadcnOptions"
import { runRules, type UIHandlers, type UIBindings } from "./shadcnEvents"

export const identifyParts = (parts: Record<string, unknown>) =>
  new Map(Object.entries(parts).map(([key, value]) => [value, key]))
type Props = Record<string, unknown>
function normalize(name: string, props: Props, original: Props) {
  if (props.className && original.className)
    props.className = original.className + " " + props.className
  if (name === "Accordion" || name === "ToggleGroup") {
    if (props.type === "multiple") {
      props.defaultValue = String(props.defaultValue ?? "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
      if (name === "Accordion") props.collapsible = undefined
    }
  }
  if (name === "Calendar") {
    const disabled = []
    if (props.disabledBefore) disabled.push({ before: props.disabledBefore })
    if (props.disabledAfter) disabled.push({ after: props.disabledAfter })
    if (disabled.length) props.disabled = disabled
    delete props.disabledBefore
    delete props.disabledAfter
  }
  if (name === "Drawer" && typeof props.snapPoints === "string") {
    const stops = props.snapPoints
      .split(",")
      .map(Number)
      .filter((x) => x > 0 && x <= 1)
      .sort((a, b) => a - b)
    props.snapPoints = stops.length ? stops : undefined
  }
  if (name === "Carousel") {
    const opts: Props = {}
    for (const key of ["loop", "dragFree", "duration", "align", "slidesToScroll"]) {
      if (key in props) {
        opts[key] = props[key]
        delete props[key]
      }
    }
    props.opts = opts
  }
  if (name === "Slider") {
    const min = Number(props.min ?? 0),
      max = Number(props.max ?? 100)
    if (max <= min) props.max = min + 100
    const values = [...(original.defaultValue as number[])]
    if (typeof props.rangeEnd === "number") values.push(props.rangeEnd)
    props.defaultValue = values
      .map((n) => Math.max(min, Math.min(Number(props.max ?? 100), n)))
      .sort((a, b) => a - b)
    delete props.rangeEnd
  }
  if (name === "Progress" && typeof props.max === "number") {
    if (props.max <= 0) props.max = 100
    props.value = Math.min(Number(props.max), Number(original.value))
  }
}

export function configureTree(
  tree: React.ReactNode,
  identities: Map<unknown, string>,
  component: string,
  raw: string,
  layerId: string,
  design: boolean,
  handlers?: UIHandlers,
  bindings?: UIBindings,
) {
  if (!raw) return tree
  const config = readOptions(raw, component)
  const counts: Record<string, number> = {}
  function visit(child: React.ReactNode): React.ReactNode {
    if (Array.isArray(child)) return React.Children.toArray(child).map(visit)
    if (!React.isValidElement<Props>(child)) return child
    if(child.type===Slot)return child
    const part = identities.get(child.type)
    const props: Props = {}
    if (part) {
      const index = counts[part] ?? 0
      counts[part] = index + 1
      const shared = config[part],
        specific = config[part + ":" + index]
      if (shared || specific) {
        Object.assign(props, typedProps(part, { ...shared?.props, ...specific?.props }))
        normalize(part, props, child.props)
        if (design) {
          delete props.defaultOpen
          delete props.id
        } else {
          const binding = specific?.binding || shared?.binding
          if (binding && bindings && Object.hasOwn(bindings, binding)) {
            Object.assign(props, bindings[binding]({ component, layerId, part, index }))
            for (const [key, initial] of [
              ["value", "defaultValue"],
              ["checked", "defaultChecked"],
              ["open", "defaultOpen"],
              ["pressed", "defaultPressed"],
            ]) {
              if (key in props) props[initial] = undefined
            }
          }
          const rules = [...(shared?.rules ?? []), ...(specific?.rules ?? [])]
          for (const event of new Set(rules.map((r) => r.event))) {
            const previous = props[event] ?? child.props[event]
            const selected = rules.filter((r) => r.event === event)
            props[event] = (...args: unknown[]) => {
              const prevented = runRules(
                selected,
                { component, layerId, part, index, event },
                args,
                handlers,
              )
              if (!prevented && typeof previous === "function") return previous(...args)
            }
          }
        }
      }
    }
    if ("children" in child.props) props.children = visit(child.props.children as React.ReactNode)
    return React.cloneElement(child, props)
  }
  return visit(tree)
}
