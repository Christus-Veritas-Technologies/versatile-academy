import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import { prisma } from "./db";
import { BRAND } from "./brand";
import { env } from "./env";
import { auth } from "./routes/auth";
import { contact } from "./routes/contact";
import { manage } from "./routes/manage";
import { portal } from "./routes/portal";
import { staff } from "./routes/staff";

const app = new Hono();

app.use(logger());
app.use(secureHeaders());
app.use(
  cors({
    origin: (origin) => (env.origins.includes(origin) ? origin : null),
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  }),
);

app.get("/", (c) => c.json({ name: `${BRAND.name} API`, status: "ok" }));
app.get("/health", async (c) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return c.json({ status: "ok", db: "up" });
  } catch {
    return c.json({ status: "degraded", db: "down" }, 503);
  }
});

app.route("/auth", auth);
app.route("/portal", portal);
app.route("/staff", staff);
app.route("/staff", manage);
app.route("/contact", contact);

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status);
  if (err instanceof SyntaxError) return c.json({ error: "Invalid request body" }, 400);
  console.error(err);
  return c.json({ error: "Something went wrong on our side. Please try again." }, 500);
});

console.log(`${BRAND.name} API listening on :${env.PORT}`);

export default { port: env.PORT, fetch: app.fetch };
