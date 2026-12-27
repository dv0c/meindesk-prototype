import AuthScreen, { type AccessProps } from "../AuthScreen"
export const metadata = { title: "Create account" }
export default function Page(props: AccessProps) {
  return <AuthScreen {...props} register />
}
