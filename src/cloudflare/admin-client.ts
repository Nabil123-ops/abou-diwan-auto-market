import { supabase } from "@/integrations/supabase/client";

export async function adminRequest<T>(operation: string, data?: unknown): Promise<T | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Please sign in again.");
  const response = await fetch("/api/showroom/" + operation, {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + session.access_token,
      "Content-Type": data instanceof Blob ? data.type : "application/json",
    },
    body: data instanceof Blob ? data : JSON.stringify(data ?? {}),
  });
  if (response.status === 204 && response.headers.get("X-Showroom-Store") === "preview")
    return null;
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? "This item changed or the URL name is taken. Refresh and review it."
        : response.status === 403
          ? "Staff access required."
          : "Could not complete this request. Please try again.",
    );
  return response.json() as Promise<T>;
}
