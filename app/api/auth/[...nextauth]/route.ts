// app/api/auth/[...nextauth]/route.ts
import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@/app/generated/prisma/client";
import bcrypt from "bcrypt";

declare module "next-auth" {
  interface User {
    id: number;
    role?: string;
  }
  interface Session {
    user: {
      id: number;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: number;
    role?: string;
  }
}

// Initialize Prisma Client
const prisma = new PrismaClient();

// Check for required environment variables
if (!process.env.NEXTAUTH_SECRET) {
  console.error("NEXTAUTH_SECRET environment variable is required");
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "admin@example.com" },
        password: { label: "Password", type: "password" },
      },
      /**
       * authorize - called when credentials provider is used.
       * Return a user object (with at least id) on success or null on failure.
       */
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.adminUser.findUnique({
          where: { email: credentials.email.toLowerCase() },
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;
        if (user.deletedAt) return null;

        // Return the minimal user object required by NextAuth
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
        };
      },
    }),
  ],
  // Use JWT for sessions (stateless)
  session: {
    strategy: "jwt",
  },
  // JWT options (NextAuth uses NEXTAUTH_SECRET)
  jwt: {
    // tokenMaxAge and encryption settings can be added here if desired
  },
  callbacks: {
    /**
     * jwt callback is called when a token is created (on sign in) or updated.
     * We attach id and role to the token so it will be available in session.
     */
    async jwt({ token, user }) {
      if (user) {
        token.id = typeof user.id === 'number' ? user.id : Number(user.id);
        token.role = (user as any).role;
      }
      return token;
    },

    /**
     * session callback runs whenever a session is checked.
     * We copy id and role from the token into session.user for easy access.
     */
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as number;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  // A sensible default secret — NEXTAUTH_SECRET must be set in env
  secret: process.env.NEXTAUTH_SECRET,
  // Optional: customize pages if you have custom login route(s)
  pages: {
    signIn: "/admin/login",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

