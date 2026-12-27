import AuthScreen, { type AccessProps } from "../AuthScreen"
export const metadata = { title: "Sign in" }
export default function Page(props: AccessProps) {
  return <AuthScreen {...props} />
}
