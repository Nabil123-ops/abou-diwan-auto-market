import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Only a service-role read can distinguish an empty owner list from rows hidden by RLS.
export async function registrationMode() {
  try {
    const { data, error } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("role", "admin")
      .limit(1);
    if (error || !data) return "unavailable";
    if (data.length) return "staff";
    return (process.env["SHOWROOM_SETUP_CODE"]?.length ?? 0) >= 32 ? "owner" : "unconfigured";
  } catch {
    return "unavailable";
  }
}

async function matchesCode(candidate: string, secret: string) {
  const digest = (value: string) =>
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  const [a, b] = await Promise.all([digest(candidate), digest(secret)]);
  const expected = new Uint8Array(a);
  return (
    new Uint8Array(b).reduce((difference, byte, i) => difference | (byte ^ expected[i]!), 0) === 0
  );
}

export async function createFirstOwner(input: { email: string; password: string; code: string }) {
  const secret = process.env["SHOWROOM_SETUP_CODE"];
  if (!secret || secret.length < 32 || !(await matchesCode(input.code, secret))) return "denied";
  // Re-check at submission. A tab that opened before setup finished cannot grant another role.
  if ((await registrationMode()) !== "owner") return "denied";
  // The existing first-account trigger assigns the role. Never accept a role from the form.
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  });
  if (error || !data.user) return "failed";
  return "created";
}
