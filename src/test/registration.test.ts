import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFirstOwner, registrationMode } from "@/lib/registration.server";

const db = vi.hoisted(() => ({ lookup: vi.fn(), createUser: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      expect(table).toBe("user_roles");
      return {
        select: () => ({
          eq: (column: string, value: string) => {
            expect([column, value]).toEqual(["role", "admin"]);
            return { limit: db.lookup };
          },
        }),
      };
    },
    auth: { admin: { createUser: db.createUser } },
  },
}));

const credentials = { email: "owner@example.com", password: "test-only-long-password" };
const code = crypto.randomUUID();
describe("Showroom registration", () => {
  beforeEach(() => {
    vi.stubEnv("SHOWROOM_SETUP_CODE", code);
    db.lookup.mockResolvedValue({ data: [], error: null });
    db.createUser.mockResolvedValue({ data: { user: { id: "fake-user" } }, error: null });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });
  it("keeps registration closed if the role lookup fails", async () => {
    db.lookup.mockRejectedValue(new Error("unavailable"));
    expect(await registrationMode()).toBe("unavailable");
    expect(await createFirstOwner({ ...credentials, code })).toBe("denied");
    expect(db.createUser).not.toHaveBeenCalled();
  });
  it("requires a configured setup code and rejects an invalid one", async () => {
    expect(await createFirstOwner({ ...credentials, code: "incorrect" })).toBe("denied");
    vi.stubEnv("SHOWROOM_SETUP_CODE", "");
    expect(await registrationMode()).toBe("unconfigured");
    expect(await createFirstOwner({ ...credentials, code: "" })).toBe("denied");
    expect(db.createUser).not.toHaveBeenCalled();
  });
  it("keeps the setup code out of account data", async () => {
    expect(await registrationMode()).toBe("owner");
    expect(await createFirstOwner({ ...credentials, code })).toBe("created");
    expect(db.createUser).toHaveBeenCalledWith({ ...credentials, email_confirm: true });
  });
  it("blocks a stale owner form once the first admin exists", async () => {
    expect(await registrationMode()).toBe("owner");
    db.lookup.mockResolvedValue({ data: [{ role: "admin" }], error: null });
    expect(await registrationMode()).toBe("staff");
    expect(await createFirstOwner({ ...credentials, code })).toBe("denied");
    expect(db.createUser).not.toHaveBeenCalled();
  });
});
