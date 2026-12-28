"use client"

import { useId, useState } from "react"

interface ComboboxProps<T> extends Omit<
  React.ComponentProps<"input">,
  "onSelect" | "value" | "type" | "defaultValue" | "children"
> {
  onOpenChange?: (open: boolean) => void
  items: T[]
  value: string
  onSelect: (item: T) => void
  itemLabel: (item: T) => string
  placeholder?: string
}

export function Combobox<T>({
  items,
  value,
  onSelect,
  itemLabel,
  placeholder,
  onOpenChange,
  onFocus,
  onBlur,
  onChange,
  onKeyDown,
  className,
  ...rest
}: ComboboxProps<T>) {
  const listId = useId()
  const [index, highlight] = useState(-1)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)

  const filteredItems = query
    ? items.filter((item) => itemLabel(item).toLowerCase().includes(query.toLowerCase()))
    : items

  function show(next: boolean) {
    if (open !== next) onOpenChange?.(next)
    setOpen(next)
    highlight(-1)
    if (!next) setQuery("")
  }
  function choose(item: T) {
    onSelect(item)
    show(false)
  }
  return (
    <div className="relative w-full">
      <input
        {...rest}
        type="text"
        role="combobox"
        aria-label={rest["aria-label"] || placeholder}
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-activedescendant={
          open && index >= 0 && index < filteredItems.length ? listId + "-" + index : undefined
        }
        placeholder={value || placeholder}
        value={open ? query : value}
        onFocus={(e) => {
          onFocus?.(e)
          show(true)
        }}
        onClick={(e) => {
          rest.onClick?.(e)
          if (!open) show(true)
        }}
        onBlur={(e) => {
          onBlur?.(e)
          show(false)
        }}
        onChange={(e) => {
          onChange?.(e)
          setQuery(e.target.value)
          show(true)
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || e.nativeEvent.isComposing) return
          const count = filteredItems.length
          if (e.key === "Escape" && open) {
            e.preventDefault()
            e.stopPropagation()
            show(false)
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            show(true)
            if (!count) return
            const next =
              e.key === "ArrowDown" ? (index + 1) % count : index <= 0 ? count - 1 : index - 1
            highlight(next)
            requestAnimationFrame(() =>
              document.getElementById(listId + "-" + next)?.scrollIntoView({ block: "nearest" }),
            )
          } else if (open && e.key === "Enter" && count) {
            e.preventDefault()
            choose(filteredItems[index >= 0 && index < count ? index : 0])
          }
        }}
        className={"w-full border px-2 py-1 rounded " + (className || "")}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-60 w-full overflow-auto border bg-background shadow-lg rounded"
        >
          {!filteredItems.length && (
            <li role="option" aria-disabled="true" className="px-4 py-2">
              No results
            </li>
          )}
          {filteredItems.map((item, idx) => (
            <li
              key={idx}
              onMouseDown={(e) => e.preventDefault()}
              id={listId + "-" + idx}
              role="option"
              aria-selected={value === itemLabel(item)}
              onClick={() => choose(item)}
              className={
                "cursor-pointer px-4 py-2 hover:bg-primary/10 " +
                (index === idx ? "bg-primary/10" : "")
              }
            >
              {itemLabel(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
