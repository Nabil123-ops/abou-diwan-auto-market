import { adminRequest } from "@/cloudflare/admin-client";
import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Phone, Mail, Save } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/site/Icons";
import {
  type Product,
  type Inquiry,
  type Category,
  type Settings,
  listingPhotos,
  listingImageUrl,
  inquiryNumber,
  slugify,
  STATUS_LABEL,
  INQUIRY_KINDS,
  INQUIRY_STATUSES,
  whatsappLink,
} from "@/lib/site";
import { supabase } from "@/integrations/supabase/client";
import { Photos } from "./Photos";
import { savePhotos, type Photo } from "./media";

type Close = { close: () => void };
type Data = Record<string, string>;
const optionalNumber = (value: string | undefined) => (value ? Number(value) : null);
function required(value: string | undefined) {
  if (!value) throw new Error("Please complete all required fields.");
  return value;
}
function check(error: { code?: string } | null) {
  if (error)
    throw new Error(
      error.code === "23505"
        ? "That URL name is already taken. Choose another."
        : "Could not save. Check your access and try again.",
    );
}

function Editor({
  title,
  close,
  save,
  children,
  label = "Save changes",
}: Close & {
  title: string;
  save: (data: Data) => Promise<void>;
  children: ReactNode;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const client = useQueryClient();
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <SheetContent
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl [&>button]:p-1"
        aria-describedby={undefined}
      >
        <SheetTitle className="race-title border-b px-6 py-5 pr-14 text-3xl">{title}</SheetTitle>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(
              Array.from(new FormData(e.currentTarget), ([key, value]) => [
                key,
                String(value).trim(),
              ]),
            );
            setBusy(true);
            setError("");
            try {
              await save(data);
              await client.invalidateQueries({ queryKey: ["workspace"] });
              toast.success("Changes saved");
              close();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Unable to save. Please try again.");
              setBusy(false);
            }
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto p-6">
            <fieldset className="admin-fields space-y-6" disabled={busy}>
              {children}
            </fieldset>
          </div>
          <div className="border-t bg-white p-5">
            {error && (
              <p role="alert" className="mb-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button variant="outline" type="button" disabled={busy} onClick={close}>
                Cancel
              </Button>
              <Button className="bg-accent hover:bg-ink" disabled={busy}>
                <Save />
                {busy ? "Saving…" : label}
              </Button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function UrlName({ value, fallback }: { value?: string; fallback: string }) {
  return (
    <label>
      URL name
      <input
        name="slug"
        defaultValue={value}
        placeholder="Generated from the name"
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        title="Lowercase letters, numbers and hyphens"
        readOnly={!!value}
        className="read-only:bg-secondary"
      />
      <small>{value ? "Existing links stay the same." : fallback}</small>
    </label>
  );
}

export function ProductEditor({
  item: p,
  categories,
  close,
}: Close & { item: Product | null; categories: Category[] }) {
  const [photos, setPhotos] = useState<Photo[]>(() =>
    listingPhotos(p?.images ?? []).map((src) => ({ src })),
  );
  const [priceOnRequest, setRequest] = useState(p?.price_on_request ?? true);
  return (
    <Editor
      title={p ? "Edit listing" : "New listing"}
      close={close}
      save={async (d) => {
        const title = required(d["title"]);
        const slug = p?.slug || d["slug"] || slugify(title);
        // Normalize imported JPEG links so the legacy cover heuristic never reorders a saved gallery.
        const images = (await savePhotos(photos, "products")).map(listingImageUrl);
        const values = {
          title,
          slug,
          images,
          brand: d["brand"] || null,
          model: d["model"] || null,
          year: optionalNumber(d["year"]),
          price: priceOnRequest ? null : optionalNumber(d["price"]),
          price_on_request: priceOnRequest,
          mileage_km: optionalNumber(d["mileage_km"]),
          category_id: d["category_id"] || null,
          condition: required(d["condition"]),
          status: required(d["status"]),
          featured: !!d["featured"],
          fuel_type: d["fuel_type"] || null,
          engine_cc: d["engine_cc"] || null,
          vehicle_type: d["vehicle_type"] || null,
          transmission: d["transmission"] || null,
          stock_number: d["stock_number"] || null,
          description: d["description"] || null,
          sort_order: Number(d["sort_order"] || 0),
          updated_at: new Date().toISOString(),
        };
        if (await adminRequest("product", { key: p?.id, version: p?.updated_at, values })) return;
        const table = supabase.from("products");
        const { error } = await (
          p
            ? table.update(values).eq("id", p.id).eq("updated_at", p.updated_at)
            : table.insert(values)
        )
          .select("id")
          .single();
        if (error?.code === "PGRST116")
          throw new Error("This listing changed. Refresh and review it before saving.");
        check(error);
      }}
    >
      <label>
        Listing title *
        <input name="title" required defaultValue={p?.title} dir="auto" maxLength={160} />
      </label>
      <div className="field-grid">
        <label>
          Category
          <select name="category_id" defaultValue={p?.category_id ?? ""}>
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue={p?.status ?? "draft"}>
            {Object.entries(STATUS_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Condition
          <select name="condition" defaultValue={p?.condition ?? "New"}>
            {Array.from(new Set(["New", "Like New", "Used", p?.condition || "New"])).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        <label>
          Price (USD)
          <input
            name="price"
            disabled={priceOnRequest}
            required={!priceOnRequest}
            type="number"
            step="0.01"
            min="0"
            defaultValue={p?.price ?? ""}
          />
        </label>
        <label className="check-field">
          <input type="checkbox" name="featured" defaultChecked={p?.featured} />
          Featured listing
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={priceOnRequest}
            onChange={(e) => setRequest(e.target.checked)}
          />
          Price on request
        </label>
      </div>
      <Photos photos={photos} change={setPhotos} />
      <label>
        Description
        <textarea rows={5} name="description" dir="auto" defaultValue={p?.description ?? ""} />
      </label>
      <div className="field-grid">
        {(
          [
            ["brand", "Brand"],
            ["model", "Model"],
            ["year", "Year"],
            ["engine_cc", "Engine (cc)"],
            ["vehicle_type", "Vehicle type"],
            ["mileage_km", "Mileage (km)"],
            ["fuel_type", "Fuel"],
            ["transmission", "Transmission"],
            ["stock_number", "Stock number"],
            ["sort_order", "Display order"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type={["year", "mileage_km", "sort_order"].includes(key) ? "number" : "text"}
              min={key === "year" ? 1900 : key === "mileage_km" ? 0 : undefined}
              max={key === "year" ? new Date().getFullYear() + 2 : undefined}
              name={key}
              defaultValue={p?.[key] ?? (key === "vehicle_type" ? "Motorcycle" : "")}
            />
          </label>
        ))}
      </div>
      <UrlName
        value={p?.slug ?? ""}
        fallback="For Arabic names, choose a unique English URL name."
      />
      <p className="text-xs text-muted-foreground">
        Draft listings stay out of the public inventory. Only upload photos intended for public
        viewing.
      </p>
    </Editor>
  );
}

export function CategoryEditor({ item: c, close }: Close & { item: Category | null }) {
  const [photos, setPhotos] = useState<Photo[]>(c?.image_url ? [{ src: c.image_url }] : []);
  return (
    <Editor
      title={c ? "Edit category" : "New category"}
      close={close}
      save={async (d) => {
        const name = required(d["name"]);
        const values = {
          name,
          slug: c?.slug || d["slug"] || slugify(name),
          description: d["description"] || null,
          sort_order: Number(d["sort_order"] || 0),
          image_url: (await savePhotos(photos, "categories"))[0] ?? null,
        };
        if (await adminRequest("category", { key: c?.id, values })) return;
        const table = supabase.from("categories");
        const { error } = await (c ? table.update(values).eq("id", c.id) : table.insert(values))
          .select("id")
          .single();
        check(error);
      }}
    >
      <label>
        Category name *<input required name="name" maxLength={80} defaultValue={c?.name} />
      </label>
      <UrlName value={c?.slug ?? ""} fallback="For example, touring-bikes" />
      <label>
        Description
        <textarea rows={4} name="description" defaultValue={c?.description ?? ""} />
      </label>
      <label>
        Display order
        <input name="sort_order" type="number" defaultValue={c?.sort_order ?? 0} />
      </label>
      <Photos photos={photos} change={setPhotos} single />
    </Editor>
  );
}

export function InquiryEditor({
  item,
  product,
  close,
}: Close & { item: Inquiry; product: Product | undefined }) {
  const wa = whatsappLink(
    inquiryNumber(item.phone),
    "Hello " + item.name + ", this is Ets. Joseph Abou Diwan following up on your inquiry.",
  );
  return (
    <Editor
      title={INQUIRY_KINDS[item.kind] || "Inquiry"}
      close={close}
      save={async (d) => {
        if (
          await adminRequest("inquiry", {
            id: item.id,
            status: required(d["status"]),
            staff_notes: d["staff_notes"] || null,
          })
        )
          return;
        const { error } = await supabase
          .from("inquiries")
          .update({ status: required(d["status"]), staff_notes: d["staff_notes"] || null })
          .eq("id", item.id)
          .select("id")
          .single();
        check(error);
      }}
    >
      <div className="space-y-2 rounded-xl bg-secondary p-5 text-sm wrap-anywhere">
        <h3 className="text-xl font-bold">{item.name}</h3>
        <a className="flex items-center gap-2" href={"tel:" + item.phone}>
          <Phone size={15} />
          {item.phone}
        </a>
        {item.email && (
          <a className="flex items-center gap-2" href={"mailto:" + item.email}>
            <Mail size={15} />
            {item.email}
          </a>
        )}
        {wa && (
          <a
            className="inline-flex items-center gap-2 font-semibold underline"
            href={wa}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon className="size-5" />
            Reply via WhatsApp
          </a>
        )}
      </div>
      {product && (
        <p className="font-semibold">
          {product.title} {product.stock_number}
        </p>
      )}
      <dl className="divide-y text-sm">
        {Object.entries(item.details).map(([k, v]) => (
          <div className="flex justify-between gap-4 py-2" key={k}>
            <dt>{k}</dt>
            <dd className="text-right font-medium wrap-anywhere">{String(v)}</dd>
          </div>
        ))}
      </dl>
      {item.message && (
        <p className="whitespace-pre-wrap wrap-anywhere" dir="auto">
          {item.message}
        </p>
      )}
      <label>
        Status
        <select name="status" defaultValue={item.status}>
          {INQUIRY_STATUSES.map((x) => (
            <option key={x} value={x}>
              {x.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <label>
        Private staff notes
        <textarea name="staff_notes" rows={5} defaultValue={item.staff_notes ?? ""} />
      </label>
    </Editor>
  );
}

export function SettingsEditor({ settings, close }: Close & { settings: Settings }) {
  const fields = [
    ["phone", "Phone"],
    ["whatsapp", "WhatsApp with country code"],
    ["address", "Address"],
    ["hours", "Opening hours"],
    ["maps", "Google Maps"],
    ["instagram", "Instagram"],
    ["tiktok", "TikTok"],
    ["facebook", "Facebook"],
    ["hero_title", "Homepage headline"],
    ["about", "About the showroom"],
    ["story", "Our story"],
  ] as const;
  return (
    <Editor
      title="Showroom settings"
      close={close}
      save={async (d) => {
        const rows = fields
          .map(([key]) => ({ key, value: d[key] || "" }))
          .filter((r) => r.value !== (settings[r.key] ?? ""));
        if (rows.length) {
          if (await adminRequest("settings", rows)) return;
          const { error } = await supabase
            .from("site_settings")
            .upsert(rows, { onConflict: "key" });
          check(error);
        }
      }}
    >
      {fields.map(([key, label]) => {
        const link = ["maps", "instagram", "tiktok", "facebook"].includes(key);
        return (
          <label key={key}>
            {label}
            {["hours", "about", "story"].includes(key) ? (
              <textarea rows={4} name={key} defaultValue={settings[key]} />
            ) : (
              <input
                type={link ? "url" : "text"}
                pattern={link ? "https://.+" : undefined}
                title={link ? "Use an HTTPS link" : undefined}
                name={key}
                defaultValue={settings[key]}
              />
            )}
          </label>
        );
      })}
    </Editor>
  );
}
