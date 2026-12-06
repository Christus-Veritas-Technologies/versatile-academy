import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import { prisma } from "../db";
import { env } from "../env";
import type { Role } from "../generated/prisma/enums";

export const SESSION_COOKIE = "fca_session";
const DAY = 60 * 60 * 24;

export type SessionUser = {
  id: string;
  role: Role;
  fullName: string;
  email: string | null;
  title: string | null;
  studentId: string | null;
};

export type AppEnv = { Variables: { user: SessionUser } };

export const STAFF_ROLES: Role[] = ["ROOT", "HEAD", "TEACHER"];

export async function startSession(c: Context, userId: string, remember: boolean) {
  const maxAge = remember ? 30 * DAY : DAY;
  const token = await sign(
    { sub: userId, exp: Math.floor(Date.now() / 1000) + maxAge },
    env.JWT_SECRET,
    "HS256",
  );
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "Lax",
    path: "/",
    maxAge,
    domain: env.COOKIE_DOMAIN,
  });
}

export function endSession(c: Context) {
  deleteCookie(c, SESSION_COOKIE, { path: "/", domain: env.COOKIE_DOMAIN, secure: env.isProd });
}

async function readUser(c: Context): Promise<SessionUser | null> {
  const bearer = c.req.header("authorization")?.replace(/^Bearer\s+/i, "");
  const token = getCookie(c, SESSION_COOKIE) ?? bearer;
  if (!token) return null;
  try {
    const payload = await verify(token, env.JWT_SECRET, "HS256");
    const user = await prisma.user.findUnique({
      where: { id: String(payload.sub) },
      select: { id: true, role: true, fullName: true, email: true, title: true, studentId: true },
    });
    return user;
  } catch {
    return null;
  }
}

export const requireAuth = (roles?: Role[]): MiddlewareHandler<AppEnv> => async (c, next) => {
  const user = await readUser(c);
  if (!user) return c.json({ error: "Please log in to continue." }, 401);
  if (roles && !roles.includes(user.role)) {
    return c.json({ error: "You don't have access to this page." }, 403);
  }
  c.set("user", user);
  await next();
};

export const hashPassword = (pw: string) => Bun.password.hash(pw, { algorithm: "argon2id" });
export const verifyPassword = (pw: string, hash: string) => Bun.password.verify(pw, hash);

export function publicUser(u: SessionUser) {
  return {
    id: u.id,
    role: u.role,
    fullName: u.fullName,
    email: u.email,
    title: u.title,
    isStaff: STAFF_ROLES.includes(u.role),
  };
}
