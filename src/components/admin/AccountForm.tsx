import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getRegistrationMode, registerFirstOwner } from "@/lib/registration.functions";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AccountForm() {
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const checkMode = useServerFn(getRegistrationMode);
  const setupOwner = useServerFn(registerFirstOwner);
  const mode = useQuery({
    queryKey: ["showroom-registration"],
    queryFn: () => checkMode(),
    enabled: signup,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const owner = mode.data === "owner";
  const ready = !signup || (!mode.isFetching && !mode.isError && (owner || mode.data === "staff"));

  function switchForm(next: boolean, message = "") {
    setSignup(next);
    setShow(false);
    setError("");
    setNotice(message);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !ready) return;
    const values = new FormData(e.currentTarget);
    const credentials = { email: email.trim(), password: String(values.get("password")) };
    setNotice("");
    setError("");
    if (signup && credentials.password !== values.get("confirm")) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (!signup) {
        const result = await supabase.auth.signInWithPassword(credentials);
        if (result.error)
          setError("Sign-in failed. Check your email and password or contact the owner.");
        return;
      }
      if (owner) {
        const result = await setupOwner({
          data: { ...credentials, code: String(values.get("code")).trim() },
        });
        if (result === "created")
          switchForm(false, "Account created. Sign in to check your showroom access.");
        else
          setError(
            result === "denied"
              ? "Check your setup code or reload if the owner is already registered."
              : "Could not create the account. Check the email and password or contact the project owner.",
          );
        return;
      }
      if ((await checkMode()) !== "staff") {
        setError("Registration has changed. Reload to try again.");
        return;
      }
      const { data, error: signupError } = await supabase.auth.signUp({
        ...credentials,
        options: { emailRedirectTo: new URL("/admin", window.location.origin).href },
      });
      if (signupError) {
        setError(
          signupError.code === "signup_disabled"
            ? "Registration is closed. Contact the showroom owner for an account."
            : signupError.code === "weak_password"
              ? "Choose a stronger password and try again."
              : signupError.status === 429
                ? "Too many attempts. Please wait before trying again."
                : "Could not sign up. Try signing in if you already have an account, or contact the owner.",
        );
        return;
      }
      if (!data.session)
        switchForm(
          false,
          "Check your inbox for a confirmation link. If you already have an account, sign in. The owner must approve dashboard access.",
        );
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid min-h-dvh bg-ink lg:grid-cols-[1.35fr_1fr]">
      <div className="relative isolate flex min-h-44 flex-col justify-between overflow-hidden p-6 text-white lg:p-[5vw]">
        <img
          src="/showroom/sport.webp"
          alt=""
          className="absolute inset-0 -z-20 size-full object-cover object-[77%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/15 to-black/50" />
        <Link to="/" className="flex w-fit items-center gap-2 text-sm font-semibold">
          <ArrowLeft size={16} /> Back to showroom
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
      <div className="flex items-center justify-center rounded-t-3xl bg-white px-6 py-9 lg:rounded-none">
        <section className="w-full max-w-sm space-y-5">
          <div className="flex items-center gap-4">
            <Logo className="size-12" />
            <p className="kicker text-accent">Showroom admin</p>
          </div>
          <div>
            <h1 className="display text-5xl">{signup ? "Sign up" : "Sign in"}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {!signup
                ? "Use your authorized showroom account."
                : owner
                  ? "Use your private setup code to register the first showroom owner."
                  : "New accounts need owner approval to access the dashboard."}
            </p>
          </div>
          {notice && (
            <div
              role="status"
              className="flex gap-3 rounded-md bg-secondary p-4 text-sm leading-relaxed"
            >
              <MailCheck size={18} className="mt-0.5 shrink-0" />
              {notice}
            </div>
          )}
          {ready ? (
            <form key={signup ? "signup" : "signin"} className="space-y-5" onSubmit={submit}>
              <label className="block text-sm font-semibold">
                Email address
                <Input
                  name="email"
                  required
                  type="email"
                  autoComplete="username"
                  maxLength={255}
                  className="mt-2 h-12"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  readOnly={busy}
                />
              </label>
              {owner && signup && (
                <label className="block text-sm font-semibold">
                  Owner setup code
                  <Input
                    name="code"
                    required
                    type="password"
                    autoComplete="off"
                    maxLength={512}
                    className="mt-2 h-12"
                    readOnly={busy}
                  />
                </label>
              )}
              <div className="relative">
                <label className="block text-sm font-semibold">
                  Password
                  <Input
                    name="password"
                    required
                    type={show ? "text" : "password"}
                    autoComplete={signup ? "new-password" : "current-password"}
                    {...(signup
                      ? { minLength: 12, maxLength: 128, "aria-describedby": "password-hint" }
                      : {})}
                    className="mt-2 h-12 pr-12"
                    readOnly={busy}
                  />
                </label>
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  aria-pressed={show}
                  onClick={() => setShow(!show)}
                  className="absolute right-0 bottom-0 grid size-12 place-items-center text-muted-foreground"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {signup && (
                <>
                  <p className="-mt-3 text-xs text-muted-foreground" id="password-hint">
                    Use at least 12 characters.
                  </p>
                  <label className="block text-sm font-semibold">
                    Confirm password
                    <Input
                      name="confirm"
                      required
                      type={show ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      className="mt-2 h-12"
                      readOnly={busy}
                    />
                  </label>
                </>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                className="h-13 w-full bg-accent font-semibold hover:bg-ink"
                disabled={busy}
              >
                {busy
                  ? signup
                    ? "Creating account…"
                    : "Signing in…"
                  : signup
                    ? "Create account"
                    : "Sign in"}
                {busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
              </Button>
            </form>
          ) : mode.isFetching ? (
            <p role="status" className="flex items-center gap-2 py-6 text-sm">
              <LoaderCircle className="animate-spin" size={18} />
              Checking registration…
            </p>
          ) : (
            <div className="rounded-lg bg-secondary p-5 text-sm leading-relaxed">
              <p role="alert">
                {mode.data === "unconfigured"
                  ? "The first owner must set a private setup code in Lovable Cloud before signing up."
                  : "Registration is unavailable. Try again or contact the showroom owner."}
              </p>
              <Button className="mt-4" variant="outline" onClick={() => mode.refetch()}>
                Try again
              </Button>
            </div>
          )}
          <div className="border-t pt-4 text-center text-sm text-muted-foreground">
            {signup ? "Already registered?" : "New to the team?"}{" "}
            <button
              className="min-h-11 font-semibold text-accent underline-offset-4 hover:underline"
              type="button"
              disabled={busy}
              onClick={() => switchForm(!signup)}
            >
              {signup ? "Sign in" : "Sign up"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
