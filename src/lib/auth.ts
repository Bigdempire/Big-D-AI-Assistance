import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "big-d-ai-secret-key-change-in-production"
);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(payload: {
  userId: number;
  email: string;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as { userId: number; email: string };
  } catch {
    return null;
  }
}

// Get current user from either cookie or Authorization header
export async function getCurrentUser() {
  // Try cookie first
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("token")?.value;
  if (cookieToken) {
    const result = await verifyToken(cookieToken);
    if (result) return result;
  }
  return null;
}

// Get current user from request (checks Authorization header + cookie)
export async function getCurrentUserFromRequest(req: NextRequest) {
  // Try Authorization header first (for iframe/localStorage auth)
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const result = await verifyToken(token);
    if (result) return result;
  }

  // Fallback to cookie
  const cookieToken = req.cookies.get("token")?.value;
  if (cookieToken) {
    const result = await verifyToken(cookieToken);
    if (result) return result;
  }

  return null;
}
