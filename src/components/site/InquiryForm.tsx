import { useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { submitInquiry, type InquiryInput } from "@/lib/inquiries.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ExtraField = {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
};

export function InquiryForm({
  kind,
  productId,
  extra = [],
  messageLabel = "Message",
  submitLabel = "Send request",
  header,
}: {
  kind: InquiryInput["kind"];
  productId?: string;
  extra?: ExtraField[];
  messageLabel?: string;
  submitLabel?: string;
  header?: ReactNode;
}) {
  const send = useServerFn(submitInquiry);
  const [err, setErr] = useState<string | null>(null);
  const m = useMutation({
    mutationFn: send,
    onError: (e) => setErr(e instanceof Error ? e.message : "Something went wrong"),
  });

  if (m.isSuccess) {
    return (
      <div role="status" className="inquiry-panel rounded-2xl border bg-card p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12" />
        <p className="mt-4 font-display text-2xl">Request received</p>
        <p className="mt-2 text-muted-foreground">Thank you — our team will contact you shortly.</p>
      </div>
    );
  }

  return (
    <form
      className="inquiry-panel space-y-5 rounded-2xl border border-black/10 bg-card p-5 sm:p-9"
      onSubmit={(e) => {
        e.preventDefault();
        setErr(null);
        const fd = new FormData(e.currentTarget);
        const details: Record<string, string> = {};
        for (const f of extra) {
          const v = String(fd.get(f.name) ?? "").trim();
          if (v) details[f.label] = v;
        }
        const payload: InquiryInput = {
          kind,
          name: String(fd.get("name") ?? ""),
          phone: String(fd.get("phone") ?? ""),
          email: String(fd.get("email") ?? ""),
          message: String(fd.get("message") ?? ""),
          details,
          ...(productId ? { product_id: productId } : {}),
        };
        m.mutate({ data: payload });
      }}
    >
      {header}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Full name *</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            minLength={2}
            required
            maxLength={100}
            className="mt-2 h-12"
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone / WhatsApp *</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={6}
            required
            maxLength={30}
            className="mt-2 h-12"
          />
        </div>
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={255}
          className="mt-2 h-12"
        />
      </div>
      {extra.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {extra.map((f) => (
            <div key={f.name}>
              <Label htmlFor={f.name}>
                {f.label}
                {f.required ? " *" : ""}
              </Label>
              {f.options ? (
                <select
                  id={f.name}
                  name={f.name}
                  value={f.value}
                  onChange={(e) => f.onChange?.(e.target.value)}
                  required={f.required}
                  className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <Input
                  id={f.name}
                  name={f.name}
                  type={f.type ?? "text"}
                  min={f.type === "number" ? 0 : undefined}
                  required={f.required}
                  maxLength={300}
                  className="mt-2 h-12"
                />
              )}
            </div>
          ))}
        </div>
      )}
      <div>
        <Label htmlFor="message">{messageLabel}</Label>
        <Textarea id="message" name="message" rows={4} maxLength={2000} className="mt-2" />
      </div>
      {err && (
        <p role="alert" className="text-sm text-destructive">
          {err}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={m.isPending}
        className="h-13 w-full bg-accent font-semibold hover:bg-ink"
      >
        {m.isPending ? (
          <>
            <LoaderCircle className="animate-spin" />
            Sending…
          </>
        ) : (
          <>
            {submitLabel}
            <ArrowRight />
          </>
        )}
      </Button>
    </form>
  );
}
