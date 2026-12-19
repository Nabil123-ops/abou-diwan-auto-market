export type Account = { id: string; email: string; role: "admin" | "staff" | null };
export async function adminRequest<T = unknown>(operation: string, data?: unknown): Promise<T> {
  const response = await fetch("/api/showroom/" + operation, {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    credentials: "same-origin",
    headers: { "Content-Type": data instanceof Blob ? data.type : "application/json" },
    body: data instanceof Blob ? data : JSON.stringify(data ?? {}),
  });
  if (!response.ok) {
    const message = await response.json().catch(() => null);
    throw new Error(
      message?.error ??
        (response.status === 409
          ? "This item changed or the URL name is taken. Refresh and review it."
          : response.status === 403
            ? "Staff access required."
            : response.status === 401
              ? "Please sign in again."
              : "Could not complete this request. Please try again."),
    );
  }
  return response.json() as Promise<T>;
}
export async function signOut() {
  await adminRequest("logout");
  window.location.reload();
}
