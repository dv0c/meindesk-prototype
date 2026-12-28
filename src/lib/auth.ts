import { db } from "@/lib/db"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { nanoid } from "nanoid"
import GithubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcrypt"
import { cookies } from "next/headers"
import { NextAuthOptions, getServerSession } from "next-auth"
import { Role } from "@prisma/client"

const IMPERSONATION_COOKIE_NAME = "impersonation_token"

/** Cross-site iframe embed (Efindly admin) needs SameSite=None + Secure session cookies. */
function useEmbedAuthCookies(): boolean {
  return (
    process.env.AUTH_EMBED_SAMESITE_NONE === "true" ||
    process.env.NODE_ENV === "production"
  )
}

function embedCookieOptions() {
  const embed = useEmbedAuthCookies()
  return {
    httpOnly: true,
    sameSite: (embed ? "none" : "lax") as "none" | "lax",
    path: "/",
    secure: embed || process.env.NODE_ENV === "production",
  }
}

const cookieOpts = embedCookieOptions()
const embedAuthCookies = useEmbedAuthCookies()
const useSecureCookies = cookieOpts.secure

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  adapter: PrismaAdapter(db),
  session: {
    strategy: "jwt",
  },
  useSecureCookies,
  cookies: {
    sessionToken: {
      name: useSecureCookies
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token",
      options: { ...cookieOpts },
    },
    callbackUrl: {
      name: useSecureCookies
        ? "__Secure-next-auth.callback-url"
        : "next-auth.callback-url",
      options: {
        sameSite: cookieOpts.sameSite,
        path: "/",
        secure: cookieOpts.secure,
      },
    },
    csrfToken: {
      // __Host- cookies cannot be used with cross-site iframe (SameSite=None).
      name:
        useSecureCookies && embedAuthCookies
          ? "__Secure-next-auth.csrf-token"
          : useSecureCookies
            ? "__Host-next-auth.csrf-token"
            : "next-auth.csrf-token",
      options: {
        httpOnly: true,
        sameSite: cookieOpts.sameSite,
        path: "/",
        secure: cookieOpts.secure,
      },
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password)
          throw new Error("Email and password are required")

        const user = await db.user.findFirst({
          where: { email: {equals: credentials.email.trim(), mode: "insensitive"} },
        })

        if (!user || !user.hashedPassword)
          throw new Error("Invalid email or password")

        const isValid = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        )

        if (!isValid) throw new Error("Invalid email or password")

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          username: user.username,
          role: user.role,
        }
      },
    }),

    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
      ? [GithubProvider({
          clientId: process.env.GITHUB_ID,
          clientSecret: process.env.GITHUB_SECRET,
        })]
      : []),
    ...(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET
      ? [GoogleProvider({
          clientId: process.env.GOOGLE_ID,
          clientSecret: process.env.GOOGLE_SECRET,
        })]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      const cookieStore = await cookies()
      const impersonationCookie = cookieStore.get(IMPERSONATION_COOKIE_NAME)

      // --- Impersonation Handling ---
      if (
        impersonationCookie &&
        typeof impersonationCookie.value === "string" &&
        impersonationCookie.value.trim() !== ""
      ) {
        try {
          const { targetUserId, originalAdminId } = JSON.parse(
            impersonationCookie.value
          )
          const principal = token.isImpersonating ? token.originalAdminId : token.id
          if (user || !principal || principal !== originalAdminId) throw Error("Session mismatch")
          const targetUser = await db.user.findUnique({ where: { id: targetUserId } })
          const originalAdmin = await db.user.findUnique({ where: { id: originalAdminId } })

          if (targetUser && originalAdmin && originalAdmin.role === Role.ADMIN) {
            token.id = targetUser.id
            token.name = targetUser.name
            token.email = targetUser.email
            token.picture = targetUser.image
            token.username = targetUser.username
            token.role = targetUser.role
            token.isImpersonating = true
            token.originalAdminId = originalAdminId
            return token
          }
        } catch {
          console.warn("Invalid impersonation cookie.")
        }
      }

      // --- Restore from impersonation ---
      if (token.isImpersonating && token.originalAdminId) {
        const originalAdminUser = await db.user.findUnique({
          where: { id: token.originalAdminId as string },
        })

        if (originalAdminUser?.role === Role.ADMIN) {
          token.id = originalAdminUser.id
          token.name = originalAdminUser.name
          token.email = originalAdminUser.email
          token.picture = originalAdminUser.image
          token.username = originalAdminUser.username
          token.role = originalAdminUser.role
          delete token.isImpersonating
          delete token.originalAdminId
          return token
        }
      }

      delete token.isImpersonating
      delete token.originalAdminId

      const SYNC_INTERVAL_MS = 120_000
      const nowMs = Date.now()

      if (user) {
        token.id = user.id
        token.name = user.name
        token.email = user.email
        token.picture = user.image
        token.username = user.username
        token.role = user.role ?? Role.USER
        token.developerMode = user.developerMode
      }

      const lastSync = typeof token.dbLastSync === "number" ? token.dbLastSync : 0
      const canSkipDbSync =
        trigger !== "update" &&
        !user &&
        Boolean(token.id) &&
        Boolean(token.username) &&
        nowMs - lastSync < SYNC_INTERVAL_MS

      if (canSkipDbSync) {
        return token
      }

      const dbUser = token.id
        ? await db.user.findUnique({ where: { id: token.id as string } })
        : token.email
          ? await db.user.findFirst({ where: { email: token.email as string } })
          : null

      if (!dbUser) {
        return {}
      }

      token.id = dbUser.id
      token.name = dbUser.name
      token.email = dbUser.email
      token.picture = dbUser.image
      token.username = dbUser.username
      token.role = dbUser.role
      token.developerMode = dbUser.developerMode
      token.dbLastSync = nowMs

      if (!dbUser.username) {
        const newUsername = nanoid(10)
        await db.user.update({
          where: { id: dbUser.id },
          data: { username: newUsername },
        })
        token.username = newUsername
      }

      return token
    },

    async session({ session, token }) {
      if (!token?.id) {
        return { ...session, user: null }
      }

      session.user = {
        id: token.id as string,
        name: token.name,
        email: token.email,
        image: token.picture as string | null | undefined,
        username: token.username as string | null | undefined,
        role: token.role as Role,
        isImpersonating: token.isImpersonating,
        originalAdminId: token.originalAdminId as string | undefined,
        developerMode: token.developerMode,
      }
      return session
    },

    redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`
      else if (new URL(url).origin === baseUrl) return url
      return baseUrl
    },
  },
}

export const getAuthSession = async () => {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  return { ...session, user: session.user }
}
