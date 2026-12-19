import { adminRequest } from "@/cloudflare/admin-client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dashboard } from "@/components/admin/Dashboard";
import { Button } from "@/components/ui/button";
import { AccountForm } from "@/components/admin/AccountForm";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Showroom admin | Ets. Joseph Abou Diwan" },
      { name: "robots", content: "noindex,nofollow,noarchive" },
    ],
  }),
  headers: () => ({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" }),
  component: Admin,
});

function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-dvh items-center justify-center gap-3 bg-ink text-white"
    >
      <LoaderCircle className="animate-spin text-accent" />
      Checking access…
    </div>
  );
}

function Admin() {
  const [id, setId] = useState<string | null>();
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => setId(session?.user.id ?? null));
    return () => subscription.unsubscribe();
  }, []);
  if (id === undefined) return <Loading />;
  return id ? <PrivateSession key={id} id={id} /> : <AccountForm />;
}

// Private queries live only in this account's mounted session, never in the SSR catalog.
function PrivateSession({ id }: { id: string }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } }),
  );
  useEffect(() => () => client.clear(), [client]);
  return (
    <QueryClientProvider client={client}>
      <AccessGate id={id} />
    </QueryClientProvider>
  );
}

function AccessGate({ id }: { id: string }) {
  const access = useQuery({
    queryKey: ["access", id],
    refetchInterval: 60000,
    queryFn: async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error || user?.id !== id) throw new Error("Unable to verify this session.");
      const cloud = await adminRequest<{ role: "admin" | "staff" | null }>("access");
      if (cloud) return cloud.role ? { email: user.email ?? "Showroom", role: cloud.role } : null;
      const roles = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      if (roles.error) throw roles.error;
      const role = roles.data.some((r) => r.role === "admin")
        ? "admin"
        : roles.data.some((r) => r.role === "staff")
          ? "staff"
          : null;
      return role ? { email: user.email ?? "Showroom", role } : null;
    },
  });
  if (access.isPending) return <Loading />;
  if (access.isError || !access.data)
    return (
      <div className="grid min-h-dvh place-items-center bg-ink p-6">
        <section className="max-w-md rounded-2xl bg-white p-9">
          <LockKeyhole className="text-accent" />
          <h1 className="race-title mt-4 text-4xl">
            {access.isError ? "Access check failed" : "Staff access required"}
          </h1>
          <p className="my-5 text-sm leading-relaxed">
            {access.isError
              ? "Check your connection and try again."
              : "Ask the owner to approve your account. Once they assign a staff or admin role, choose Retry."}
          </p>
          <Button onClick={() => access.refetch()}>Retry</Button>{" "}
          <Button variant="outline" onClick={() => supabase.auth.signOut({ scope: "local" })}>
            Sign out
          </Button>
        </section>
      </div>
    );
  return <Dashboard email={access.data.email} role={access.data.role} />;
}
