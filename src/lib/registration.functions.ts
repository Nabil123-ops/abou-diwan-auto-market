import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getRegistrationMode = createServerFn({ method: "POST" }).handler(async () => {
  const { registrationMode } = await import("./registration.server");
  return registrationMode();
});

export const registerFirstOwner = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(255),
        password: z.string().min(12).max(128),
        code: z.string().min(1).max(512),
      })
      .strict()
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { createFirstOwner } = await import("./registration.server");
    return createFirstOwner(data);
  });
