import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Discord({ issuer: "https://discord.com", authorization: { params: { scope: "identify" } } })],
  session: { strategy: "jwt", maxAge: 86400 },
  callbacks: {
    async jwt({ token, account }) {
      if (account?.provider === "discord") token.discordId = account.providerAccountId;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.discordId === "string") {
        session.user.id = token.discordId;
      }
      return session;
    },
  },
});
