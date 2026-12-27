import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = process.env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secret);
const alg = "HS256";

type SessionPayload = {
  userId: string;
  /** Matches AdminUser.tokenVersion; changes when the password does */
  v: number;
  expiresAt: Date;
};

export async function createSession(userId: string, v: number) {
  if (!secret) throw new Error("SESSION_SECRET is not set");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await encrypt({ userId, v, expiresAt });
  (await cookies()).set("session", session, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  (await cookies()).delete("session");
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decrypt(session: string | undefined = "") {
  // Never accept tokens when no signing key is configured
  if (!session || !secret) return undefined;
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: [alg],
    });
    return payload;
  } catch {
    return undefined; // expired or tampered
  }
}
