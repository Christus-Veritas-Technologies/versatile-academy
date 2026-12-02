import { zValidator } from "@hono/zod-validator";
import type { ZodType } from "zod";
import { z } from "zod";

type Target = "json" | "query" | "param";

/** zod validator that returns a consistent `{ error, fields }` payload on failure. */
export const validate = <T extends ZodType, K extends Target>(target: K, schema: T) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const flat = z.flattenError(result.error as unknown as z.ZodError);
      const fields: Record<string, string> = {};
      for (const [k, v] of Object.entries(flat.fieldErrors as Record<string, string[] | undefined>)) {
        if (v?.[0]) fields[k] = v[0];
      }
      return c.json({ error: flat.formErrors[0] ?? "Please check the highlighted fields.", fields }, 422);
    }
  });
