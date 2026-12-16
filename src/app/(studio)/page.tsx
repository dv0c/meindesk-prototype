import { StudioHome } from "./components/StudioHome"

export const dynamic = "force-static"
export const revalidate = false

export default function StudioHomepage() {
  return <StudioHome />
}
