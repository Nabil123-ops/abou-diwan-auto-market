import { createFileRoute, Link } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/Logo";
import { Dashboard } from "@/components/admin/Dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
  return id ? <PrivateSession key={id} id={id} /> : <SignIn />;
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
              : "Your account has no showroom role. Contact the owner to request access."}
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

function SignIn() {
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="grid min-h-dvh bg-ink lg:grid-cols-[1.35fr_1fr]">
      <div className="relative isolate flex min-h-52 flex-col justify-between overflow-hidden p-6 text-white lg:p-[5vw]">
        <img
          src="/showroom/sport.webp"
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-[77%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/15 to-black/50" />
        <Link to="/" className="flex w-fit items-center gap-2 text-sm font-semibold">
          <ArrowLeft size={16} />
          Back to showroom
        </Link>
        <div>
          <p className="kicker">
            <span className="slashes" />
            Mansourieh · Since 2006
          </p>
          <p className="race-title mt-3 text-4xl leading-none lg:text-[5vw]">
            Ets. Joseph Abou Diwan<span className="text-accent">.</span>
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center rounded-t-3xl bg-white px-6 py-12 lg:rounded-none">
        <form
          className="w-full max-w-sm space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            setError("");
            setBusy(true);
            try {
              const result = await supabase.auth.signInWithPassword({
                email: String(values.get("email")).trim(),
                password: String(values.get("password")),
              });
              if (result.error)
                setError("Sign-in failed. Check your email and password or contact the owner.");
            } catch {
              setError("Could not connect. Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Logo className="size-16" />
          <div>
            <p className="kicker text-accent">Showroom admin</p>
            <h1 className="race-title my-3 text-5xl">Sign in</h1>
            <p className="text-sm text-muted-foreground">Use your authorized showroom account.</p>
          </div>
          <label className="block text-sm font-semibold">
            Email address
            <Input
              name="email"
              required
              type="email"
              autoComplete="username"
              className="mt-2 h-12"
            />
          </label>
          <div className="relative">
            <label className="block text-sm font-semibold">
              Password
              <Input
                name="password"
                required
                type={show ? "text" : "password"}
                autoComplete="current-password"
                className="mt-2 h-12 pr-12"
              />
            </label>
            <button
              type="button"
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => setShow(!show)}
              className="absolute right-0 bottom-0 grid size-12 place-items-center text-muted-foreground"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button className="h-13 w-full bg-accent font-semibold hover:bg-ink" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowRight />
          </Button>
        </form>
      </div>
    </div>
  );
}
