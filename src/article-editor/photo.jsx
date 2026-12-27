import { createRoot } from "react-dom/client"
import { SlotFillProvider } from "@wordpress/components"
import "@wordpress/components/build-style/style.css"
import { Studio } from "./StudioDialog"
const root = createRoot(document.getElementById("app"))
window.openStudio = (props) =>
  root.render(
    <SlotFillProvider>
      <Studio {...props} />
    </SlotFillProvider>,
  )
