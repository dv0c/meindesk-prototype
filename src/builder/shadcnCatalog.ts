import { node, type Dict } from "./model"

export const groups = {
  Actions: "button button-group toggle toggle-group",
  Forms:
    "input textarea checkbox switch select combobox radio-group slider calendar input-otp input-group field label",
  Layout: "card accordion tabs collapsible carousel scroll-area separator sidebar",
  Navigation: "breadcrumb navigation-menu menubar pagination command",
  Overlays:
    "dialog alert-dialog drawer sheet dropdown-menu context-menu hover-card popover tooltip",
  Data: "avatar badge chart table item kbd",
  Feedback: "alert empty progress skeleton spinner",
}
export const components = Object.values(groups).flatMap((s) => s.split(" "))
export const titleOf = (slug: string) =>
  slug
    .split("-")
    .map((x) => (x === "otp" ? "OTP" : x.charAt(0).toUpperCase() + x.slice(1)))
    .join(" ")
export const variants = ["default", "outline", "secondary", "destructive"]
const labels: Dict = {
  button: "Get started",
  badge: "New",
  avatar: "JD",
  switch: "Email notifications",
  checkbox: "Keep me signed in",
  input: "Email address",
  textarea: "Write a message…",
  kbd: "⌘ K",
  toggle: "Bold",
  card: "Project updates",
  alert: "Changes saved",
  dialog: "Project details",
  "alert-dialog": "Remove item?",
  drawer: "More details",
  sheet: "Settings",
  popover: "View details",
  sonner: "Show notification",
  tooltip: "Learn more",
  "hover-card": "View profile",
  empty: "No projects yet",
  command: "Find a page…",
  select: "Choose a page",
  combobox: "Search pages…",
  "dropdown-menu": "Options",
  "context-menu": "Right-click here",
  collapsible: "Show details",
  progress: "Upload progress",
  slider: "Volume",
  field: "Email",
  label: "Email address",
  "input-group": "Search",
  item: "New message",
}
export const hasItems = (key: string) =>
  "button-group toggle-group select combobox radio-group accordion tabs carousel scroll-area sidebar pagination breadcrumb navigation-menu menubar command dropdown-menu context-menu table chart"
    .split(" ")
    .includes(key)
export const hasDescription = (key: string) =>
  "card alert dialog alert-dialog sheet drawer popover hover-card tooltip collapsible accordion tabs empty field item sonner"
    .split(" ")
    .includes(key)
export function makeUI(key: string) {
  const p: Dict = { component: "shadcn/" + key, version: "1", label: labels[key] || titleOf(key) }
  if (hasItems(key))
    p.items =
      key === "pagination"
        ? "1\n2\n3"
        : key === "table"
          ? "Design | Active\nMarketing | Draft\nSales | Active"
          : key === "chart"
            ? "Jan | 12\nFeb | 24\nMar | 18\nApr | 39"
            : "Overview\nProjects\nSettings"
  if (key === "accordion") p.items = "Who can edit? | Workspace members with edit access.\nHow do I share? | Copy the published page link."
  if (key === "tabs") p.items = "Overview | Your workspace at a glance.\nProjects | Browse active projects.\nSettings | Manage your preferences."
  if (key === "toggle-group") p.items = "Left\nCenter\nRight"
  if (key === "radio-group") p.items = "Daily\nWeekly\nMonthly"
  if (key === "alert-dialog") Object.assign(p,{cancelText:"Cancel",confirmText:"Continue"})
  if (key === "drawer") p.closeText="Close"
  if (hasDescription(key)) p.description = "View the latest activity and changes in your workspace."
  if (["button", "badge"].includes(key)) p.variant = "default"
  if (key === "button") {
    p.size = "default"
    p.link = ""
  }
  if (key === "avatar") p.src = ""
  if (["progress", "slider"].includes(key)) p.amount = "60"
  if (["checkbox", "switch", "toggle"].includes(key)) p.checked = "no"
  return node("Component", p, {}, [], "shadcn · " + titleOf(key))
}
