import NextAuth, { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const customAdapter = PrismaAdapter(prisma) as any;

export const authOptions: AuthOptions = {
  adapter: {
    ...customAdapter,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    linkAccount: (account: any) =>
      prisma.account.create({
        data: {
          userId: account.userId,
          type: account.type,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          refresh_token: account.refresh_token,
          access_token: account.access_token,
          expires_at: account.expires_at,
          token_type: account.token_type,
          scope: account.scope,
          id_token: account.id_token,
          session_state: account.session_state,
        },
      }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    createSession: (session: any) => prisma.authSession.create({ data: session }),
    getSessionAndUser: async (sessionToken: string) => {
      const userAndSession = await prisma.authSession.findUnique({
        where: { sessionToken },
        include: { user: true },
      });
      if (!userAndSession) return null;
      const { user, ...session } = userAndSession;
      return { user, session };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    updateSession: (session: any) => prisma.authSession.update({ where: { sessionToken: session.sessionToken }, data: session }),
    deleteSession: (sessionToken: string) => prisma.authSession.delete({ where: { sessionToken } }),
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/drive.file",
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
  ],
  callbacks: {
    async signIn({ account }) {
      try {
        if (account && account.access_token) {
          // Find existing account and update tokens
          const existingAccount = await prisma.account.findFirst({
            where: { provider: account.provider, providerAccountId: account.providerAccountId }
          });
          
          if (existingAccount) {
            await prisma.account.update({
              where: { id: existingAccount.id },
              data: {
                access_token: account.access_token,
                refresh_token: account.refresh_token ?? existingAccount.refresh_token,
                expires_at: account.expires_at,
                id_token: account.id_token,
                scope: account.scope ?? existingAccount.scope,
              }
            });
          }
        }
      } catch (err) {
        console.error("Failed to update account tokens on signIn:", err);
      }
      return true;
    },
    session: async ({ session, user }) => {
      if (session?.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login', // We will build a custom login page
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
