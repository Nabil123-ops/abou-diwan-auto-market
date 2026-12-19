import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  kind: z.enum(["contact", "viewing", "offer", "repair"]),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone number")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "Digits only"),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional(),
  product_id: z.string().uuid().optional(),
  details: z.record(z.string(), z.string().max(300)).optional(),
});
export type InquiryInput = z.infer<typeof schema>;

export const submitInquiry = createServerFn({ method: "POST" })
  .validator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    const { activeStore, createInquiry } = await import("@/cloudflare/store.server");
    const store = await activeStore();
    await createInquiry(store.DB, data);
    return { ok: true };
  });
