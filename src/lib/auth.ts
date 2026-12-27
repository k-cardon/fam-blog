import { getServerSession, NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const authorizedEmails = (process.env.AUTHORIZED_EMAILS || "")
  .split(",")
  .map(normalizeEmail)
  .filter(Boolean);

const isAuthorized = (email?: string | null) =>
  !!email && authorizedEmails.includes(normalizeEmail(email));

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_API_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      return isAuthorized(user?.email);
    },
  },
};

// Rechecks the allowlist so removing someone takes effect before their session expires.
export async function getUserEmail(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  return email && isAuthorized(email) ? normalizeEmail(email) : null;
}
