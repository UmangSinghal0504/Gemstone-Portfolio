import NextAuth from 'next-auth';
import type { NextAuthResult } from 'next-auth';
import Google from 'next-auth/providers/google';

/**
 * Auth.js configuration — infrastructure only.
 * Application code must use IdentityProviderPort / AuthService, never import this from UI.
 */
const nextAuth: NextAuthResult = NextAuth({
  // Explicit so Edge middleware and Auth.js share the same secret (AUTH_SECRET).
  secret: process.env.AUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-authjs.session-token'
          : 'authjs.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === 'google') {
        token.provider = 'google';
        token.providerAccountId = account.providerAccountId;
      }
      if (profile && typeof profile === 'object') {
        const picture = (profile as { picture?: string }).picture;
        if (picture) token.picture = picture;
        const name = (profile as { name?: string }).name;
        if (name) token.name = name;
        const email = (profile as { email?: string }).email;
        if (email) token.email = email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.providerAccountId = token.providerAccountId as string | undefined;
        session.user.provider = (token.provider as string | undefined) ?? 'google';
        if (typeof token.picture === 'string') {
          session.user.image = token.picture;
        }
      }
      return session;
    },
  },
  trustHost: true,
});

export const handlers: NextAuthResult['handlers'] = nextAuth.handlers;
export const auth: NextAuthResult['auth'] = nextAuth.auth;
export const signIn: NextAuthResult['signIn'] = nextAuth.signIn;
export const signOut: NextAuthResult['signOut'] = nextAuth.signOut;
