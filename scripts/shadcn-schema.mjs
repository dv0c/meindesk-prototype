// Regenerate after changing component signatures or the Studio compositions.
import ts from "typescript"
import { writeFileSync, readFileSync } from "node:fs"
const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile).config
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd())
const file = "src/builder/Shadcn.tsx"
const program = ts.createProgram([file], options)
const checker = program.getTypeChecker(),
  source = program.getSourceFile(file)
const fields = {},
  parts = {},
  names = new Set()
function visit(n, keys = []) {
  if (ts.isSwitchStatement(n) && n.expression.getText(source) === "key") {
    let pending = []
    for (const c of n.caseBlock.clauses) {
      if (!ts.isCaseClause(c)) continue
      pending.push(c.expression.text)
      if (!c.statements.length) continue
      for (const key of pending) parts[key] = []
      visit(c, pending)
      pending = []
    }
    return
  }
  if (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) {
    const tag = n.tagName.getText(source)
    if (!["React.Fragment", "Control"].includes(tag) && (!keys.length ? tag === "Button" : true)) {
      for (const k of keys) if (!parts[k].includes(tag)) parts[k].push(tag)
      if (!fields[tag]) {
        names.add(tag)
        const type = checker.getContextualType(n.attributes)
        const out = (fields[tag] = {})
        for (const prop of type?.getProperties() || []) {
          const name = prop.name
          const t = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, n))
          const vals = t.isUnion() ? t.types : [t]
          if (/^on[A-Z]/.test(name)) {
            out[name] = "event"
            continue
          }
          if (
            /^(ref|key|asChild|children|dangerouslySetInnerHTML|formAction|srcDoc|formTarget|formMethod|action|nonce|is|slot|part|srcSet|itemProp|itemScope|itemRef|itemID|itemType|about|datatype|inlist|prefix|property|resource|rev|typeof|vocab|suppress.*|defaultChecked|defaultValue|value|checked|selected|open|pressed|index|mode|href|src|dataKey|contentEditable|autoFocus|popoverTarget.*|popover|accessKey|security|unselectable|inert|hidden|radioGroup|results|autoSave|color|inputRef|formEncType|formNoValidate|download|patternMismatch|container|wrapAround|defaultMonth|startMonth|endMonth)$/.test(
              name,
            )
          )
            continue
          if (
            name === "type" &&
            ["Accordion", "ToggleGroup", "Input", "InputGroupInput"].includes(tag)
          )
            continue
          if (vals.every((x) => x.isStringLiteral())) out[name] = vals.map((x) => x.value)
          else if (
            t.flags & ts.TypeFlags.Boolean ||
            vals.every((x) => x.flags & ts.TypeFlags.BooleanLiteral)
          )
            out[name] = "boolean"
          else if (vals.every((x) => x.flags & ts.TypeFlags.NumberLike)) out[name] = "number"
          else if (vals.some((x) => x.flags & ts.TypeFlags.String)) out[name] = "text"
        }
      }
    }
  }
  ts.forEachChild(n, (c) => visit(c, keys))
}
visit(source)
for (const key of [
  "dialog",
  "alert-dialog",
  "drawer",
  "sheet",
  "collapsible",
  "tooltip",
  "hover-card",
  "popover",
]) {
  if (!parts[key].includes("Button")) parts[key].push("Button")
}
parts.checkbox = ["Checkbox", "Label"]
parts.switch = ["Switch", "Label"]
parts["radio-group"] = ["RadioGroup", "RadioGroupItem", "Label"]
// Structural children, executable props, URLs and controlled state stay with the renderer.
for (const [part, props] of Object.entries(fields)) {
  for (const prop of Object.keys(props)) {
    if (
      ["Bar", "BarChart", "XAxis", "Search", "Spinner"].includes(part) &&
      !/^(on[A-Z].*|aria-.*|id|className|tabIndex|width|height|strokeWidth|size|radius|barSize|barGap|hide|isAnimationActive|animationDuration|animationBegin|animationEasing|tickSize|tickMargin|angle|reversed|mirror|orientation|unit|stackId|xAxisId|yAxisId)$/.test(
        prop,
      )
    )
      delete props[prop]
    if (
      [
        "noScriptCSSFallback",
        "ping",
        "useMap",
        "pattern",
        "forceMount",
        "activeSnapPoint",
        "timeZone",
        "initialFocus",
        "form",
        "srcLang",
        "crossOrigin",
        "formMethod",
        "style",
        "target",
        "referrerPolicy",
      ].includes(prop)
    )
      delete props[prop]
  }
  if ("dir" in props) props.dir = ["ltr", "rtl"]
  if ("defaultOpen" in props && !("onOpenChange" in props)) delete props.defaultOpen
}
for (const tag of ["Input", "InputGroupInput"]) {
  fields[tag].type = [
    "text",
    "email",
    "url",
    "tel",
    "search",
    "password",
    "number",
    "date",
    "time",
    "datetime-local",
    "month",
    "week",
    "color",
    "range",
  ]
}
for (const tag of [
  "Input",
  "InputGroupInput",
  "Textarea",
  "InputOTP",
  "Command",
  "CommandInput",
  "Tabs",
  "Select",
  "RadioGroup",
  "Menubar",
  "NavigationMenu",
  "Accordion",
  "ToggleGroup",
])
  fields[tag].defaultValue = "text"
for (const tag of ["Accordion", "ToggleGroup"]) fields[tag].type = ["single", "multiple"]
fields.Accordion.collapsible = "boolean"
Object.assign(fields.Calendar, {
  onSelect: "event",
  defaultMonth: "date",
  startMonth: "date",
  endMonth: "date",
  disabledBefore: "date",
  disabledAfter: "date",
  mode: ["single", "multiple", "range"],
  min: "number",
  max: "number",
})
Object.assign(fields.Carousel, {
  loop: "boolean",
  align: ["start", "center", "end"],
  dragFree: "boolean",
  duration: "number",
  slidesToScroll: "number",
  onSlideChange: "event",
})
Object.assign(fields.Drawer, { snapPoints: "text" })
Object.assign(fields.Slider, { rangeEnd: "number" })
for (const part of ["Accordion", "RadioGroup", "Select", "Tabs", "ToggleGroup"])
  fields[part].defaultValue = "text"
for (const part of [
  "Select",
  "Dialog",
  "AlertDialog",
  "Drawer",
  "Sheet",
  "Tooltip",
  "DropdownMenu",
  "Collapsible",
  "Popover",
  "HoverCard",
])
  fields[part].onOpenChange = "event"
fields.InputOTP.pattern = ["^[0-9]+$", "^[a-zA-Z0-9]+$", "^[a-zA-Z]+$"]
fields.Calendar.weekStartsOn = ["0", "1", "2", "3", "4", "5", "6"]
fields.Calendar.firstWeekContainsDate = ["1", "4"]
fields.Slider.step = "number"
fields.Progress.max = "number"
fields.Button.disabled = "boolean"
fields.Input.pattern = "text"
fields.InputGroupInput.pattern = "text"
const base = fields.div,
  overrides = {}
for (const [part, spec] of Object.entries(fields)) {
  const common = Object.keys(base).every((k) => Object.hasOwn(spec, k))
  overrides[part] = [
    common,
    Object.fromEntries(
      Object.entries(spec).filter(
        ([k, v]) => !common || JSON.stringify(base[k]) !== JSON.stringify(v),
      ),
    ),
  ]
}
const encoded = JSON.stringify({ parts, base, overrides })
writeFileSync("src/builder/shadcnSchema.json", encoded + "\n")
const mapping = Array.from(names, (n) => (/^[a-z]/.test(n) ? n + ': "' + n + '"' : n)).join(",\n  ")
const input = readFileSync(file, "utf8")
const marker = "// Generated part identities"
writeFileSync(
  file,
  input.split(marker)[0].trimEnd() +
    "\n\n" +
    marker +
    " · scripts/shadcn-schema.mjs\nconst identities = identifyParts({\n  " +
    mapping +
    ",\n})\n",
)
