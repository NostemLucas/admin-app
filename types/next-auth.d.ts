import type {} from "next-auth";

declare module "next-auth" {
  interface Session {
    error?: "RefreshTokenError";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    /** Vencimiento del access token, en segundos desde epoch. */
    expiresAt?: number;
    error?: "RefreshTokenError";
  }
}
