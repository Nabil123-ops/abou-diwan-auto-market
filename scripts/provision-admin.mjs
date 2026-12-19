import { createClient } from "@supabase/supabase-js";
import { required, remoteTarget } from "./storage.mjs";

// Use only from a trusted administrative environment. Passwords are supplied via
// private environment variables. No passwords or access tokens are written to Git.
const email = required("SHOWROOM_ADMIN_EMAIL").trim().toLowerCase();
const password = required("SHOWROOM_ADMIN_PASSWORD");
const source = createClient(required("SUPABASE_URL"), required("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});
if (!email.includes("@") || password.length < 8)
  throw new Error("Invalid administrator credentials");
const {
  data: { users },
  error: lookupError,
} = await source.auth.admin.listUsers({ page: 1, perPage: 1 });
if (lookupError || !users) throw new Error("Source service credentials could not be verified");
const target = remoteTarget();
await target.check();
const marker = (await target.query("SELECT value FROM showroom_import WHERE name='state'"))[0]
  ?.value;
if (marker !== "complete") throw new Error("Complete and verify the full migration first");

try {
  const { data, error } = await source.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user)
    throw new Error(
      "Could not create the administrator. An existing account is never overwritten.",
    );
  const id = data.user.id;
  // Preserve its role in the original source, too, for a safe rollback.
  const role = await source
    .from("user_roles")
    .upsert({ user_id: id, role: "admin" }, { onConflict: "user_id,role", ignoreDuplicates: true });
  if (role.error)
    throw new Error("Source role assignment failed. Review the new account before using it.");
  await target.query(
    "INSERT INTO user_roles(id,user_id,role) VALUES(?,?,'admin') ON CONFLICT(user_id,role) DO NOTHING",
    [crypto.randomUUID(), id],
  );
  const check = createClient(required("SUPABASE_URL"), required("SUPABASE_PUBLISHABLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signedIn = await check.auth.signInWithPassword({ email, password });
  const rows = await target.query("SELECT role FROM user_roles WHERE user_id=? AND role='admin'", [
    id,
  ]);
  if (signedIn.error || signedIn.data.user?.id !== id || rows.length !== 1)
    throw new Error("Administrator verification failed");
  await check.auth.signOut();
  console.log("Verified confirmed administrator account and D1 role.");
} finally {
  await target.close();
}
