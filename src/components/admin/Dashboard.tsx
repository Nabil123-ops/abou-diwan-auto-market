import { adminRequest, signOut } from "@/cloudflare/admin-client";
import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ChevronRight,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import {
  type Category,
  type Inquiry,
  type Product,
  formatPrice,
  listingPhotos,
  listingImageUrl,
  INQUIRY_STATUSES,
  INQUIRY_KINDS,
  STATUS_LABEL,
  categoryCover,
} from "@/lib/site";
import { CategoryEditor, ProductEditor, InquiryEditor, SettingsEditor } from "./Editors";

const tabs = [
  { name: "Overview", Icon: LayoutDashboard },
  { name: "Inventory", Icon: Package },
  { name: "Categories", Icon: Layers },
  { name: "Inquiries", Icon: Mail },
] as const;
type Tab = (typeof tabs)[number]["name"];
type Edit =
  | { kind: "product"; item: Product | null }
  | { kind: "category"; item: Category | null }
  | { kind: "inquiry"; item: Inquiry }
  | { kind: "settings" };
const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Beirut",
});

async function loadWorkspace() {
  return adminRequest<{
    products: Product[];
    categories: Category[];
    settings: Record<string, string>;
    inquiries: Inquiry[];
  }>("workspace");
}

function StaffApprovals() {
  const pending = useQuery({
    queryKey: ["staff-approvals"],
    queryFn: () => adminRequest<{ id: string; email: string; created_at: string }[]>("accounts"),
    refetchInterval: 60000,
  });
  if (!pending.data?.length) return null;
  return (
    <section className="rounded-xl border bg-white p-6">
      <h2 className="race-title text-2xl">Staff approvals</h2>
      <p className="text-sm text-muted-foreground">Approve only accounts you recognize.</p>
      {pending.data.map((account) => (
        <div key={account.id} className="flex items-center justify-between gap-3 border-t py-3">
          <span className="break-all">{account.email}</span>
          <Button
            onClick={async () => {
              try {
                await adminRequest("approve", { id: account.id });
                await pending.refetch();
                toast.success("Staff access approved.");
              } catch {
                toast.error("Could not approve account.");
              }
            }}
          >
            Approve
          </Button>
        </div>
      ))}
    </section>
  );
}
function Badge({ value }: { value: string }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${value === "new" ? "bg-red-50 text-red-700" : value === "available" ? "bg-emerald-50 text-emerald-800" : "bg-secondary text-muted-foreground"}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

export function Dashboard({ email, role }: { email: string; role: string }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [edit, setEdit] = useState<Edit>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [kind, setKind] = useState("");
  const {
    options: {
      context: { queryClient: publicCache },
    },
  } = useRouter();
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["workspace"],
    queryFn: loadWorkspace,
    refetchInterval: edit ? false : 60000,
  });
  const { products = [], categories = [], inquiries = [] } = data ?? {};
  const newCount = inquiries.filter((q) => q.status === "new").length;
  function go(next: Tab) {
    setTab(next);
    setQuery("");
    setFilter("");
    setKind("");
    window.scrollTo({ top: 0 });
  }
  function close() {
    setEdit(undefined);
    for (const key of ["categories", "products", "product", "settings"])
      publicCache.removeQueries({ queryKey: [key] });
  }
  const overview = tab === "Overview";
  const matches = (...parts: unknown[]) =>
    parts.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const visible = products.filter(
    (p) =>
      matches(p.title, p.brand, p.model, p.stock_number, p.year) &&
      (!filter || p.status === filter),
  );
  const requests = inquiries.filter(
    (i) =>
      matches(
        i.name,
        i.phone,
        i.email,
        i.message,
        products.find((p) => p.id === i.product_id)?.title,
      ) &&
      (!filter || i.status === filter) &&
      (!kind || kind === i.kind),
  );
  const groups = categories.filter((c) => matches(c.name, c.description));
  const metrics = [
    {
      name: "Available",
      count: products.filter((p) => p.status === "available").length,
      tab: "Inventory",
      filter: "available",
      Icon: Package,
    },
    {
      name: "Drafts",
      count: products.filter((p) => p.status === "draft").length,
      tab: "Inventory",
      filter: "draft",
      Icon: Layers,
    },
    { name: "New inquiries", count: newCount, tab: "Inquiries", filter: "new", Icon: Mail },
    {
      name: "Categories",
      count: categories.length,
      tab: "Categories",
      filter: "",
      Icon: LayoutDashboard,
    },
  ] as const;

  return (
    <div className="min-h-dvh bg-secondary lg:grid lg:grid-cols-[238px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-ink text-white lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex items-center gap-3 p-4 lg:p-6">
          <Logo className="size-11" />
          <div>
            <p className="text-[10px] font-bold tracking-[.18em] uppercase">Ets. Joseph</p>
            <div className="race-title text-2xl leading-none">Abou Diwan</div>
          </div>
          <Link className="ml-auto lg:hidden" aria-label="View website" to="/">
            <ArrowUpRight />
          </Link>
        </div>
        <nav
          aria-label="Management"
          className="grid grid-cols-4 gap-1 px-2 pb-3 lg:mt-10 lg:flex lg:flex-col lg:px-4"
        >
          {tabs.map(({ name, Icon }) => (
            <button
              key={name}
              onClick={() => go(name)}
              aria-current={tab === name ? "page" : undefined}
              className="flex flex-col items-center gap-2 rounded-lg p-2 text-[11px] font-medium text-ink-muted hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:text-white lg:flex-row lg:gap-3 lg:p-3 lg:text-sm"
            >
              <Icon className={tab === name ? "text-accent" : ""} size={18} />
              {name}
              {name === "Inquiries" && newCount > 0 && (
                <span className="ml-auto hidden rounded-full bg-accent px-2 text-xs text-white lg:block">
                  {newCount}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-5 border-t border-metal p-6 text-sm lg:block">
          <Link to="/" className="flex items-center justify-between hover:underline">
            View website
            <ArrowUpRight size={16} />
          </Link>
          <div>
            <p className="font-semibold capitalize">{role}</p>
            <p className="truncate text-xs text-ink-muted">{email}</p>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex h-16 items-center justify-between gap-2 border-b bg-white px-4 sm:px-8">
          <span className="hidden text-xs font-semibold text-muted-foreground sm:block">
            Showroom management
          </span>
          <button
            className="inline-flex items-center gap-2 text-sm font-semibold"
            onClick={() => refetch()}
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            className="inline-flex items-center gap-2 text-sm font-semibold disabled:opacity-50 sm:ml-auto sm:mr-4"
            disabled={!data}
            onClick={() => setEdit({ kind: "settings" })}
          >
            <Settings2 size={17} />
            Settings
          </button>
          <button
            className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent"
            onClick={async () => {
              try {
                await signOut();
              } catch {
                toast.error("Could not sign out. Please retry.");
              }
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-8 xl:p-10">
          {role === "admin" && <StaffApprovals />}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="kicker mb-2 text-muted-foreground">
                <span className="slashes" />
                Mansourieh
              </p>
              <h1 className="race-title text-4xl lg:text-5xl">{tab}</h1>
            </div>
            {tab !== "Inquiries" && (
              <Button
                disabled={!data}
                onClick={() =>
                  setEdit(
                    tab === "Categories"
                      ? { kind: "category", item: null }
                      : { kind: "product", item: null },
                  )
                }
                className="h-11 bg-accent hover:bg-ink"
              >
                <Plus />
                {tab === "Categories" ? "New category" : "New listing"}
              </Button>
            )}
          </div>
          {isError && (
            <p role="alert" className="rounded-xl bg-white p-6">
              Unable to refresh the dashboard. Check your connection and access, then select
              Refresh.
            </p>
          )}
          {!data && !isError && (
            <div role="status" className="animate-pulse rounded-xl bg-white p-8">
              Loading showroom…
            </div>
          )}
          {data && (
            <>
              {overview ? (
                <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {metrics.map(({ name, count, tab, filter, Icon }, i) => (
                    <button
                      key={name}
                      onClick={() => {
                        go(tab);
                        setFilter(filter);
                      }}
                      className={`rounded-2xl border p-4 text-left transition hover:-translate-y-1 sm:p-6 ${i === 0 ? "bg-ink text-white" : "bg-white"}`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="text-accent" size={21} />
                        <ArrowUpRight className="opacity-50" size={17} />
                      </div>
                      <span className="mt-5 block text-3xl font-bold tracking-tight sm:text-4xl">
                        {count}
                      </span>
                      <span className="text-sm opacity-75">{name}</span>
                    </button>
                  ))}
                </section>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <label className="flex h-11 min-w-0 flex-auto items-center gap-2 rounded-lg border bg-white px-4 text-sm">
                    <Search size={17} />
                    <input
                      aria-label={"Search " + tab}
                      className="min-w-0 flex-1"
                      value={query}
                      placeholder={"Search " + tab.toLowerCase()}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  {tab !== "Categories" && (
                    <select
                      aria-label="Filter by status"
                      className="h-11 rounded-lg border bg-white px-3 text-sm"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="">All statuses</option>
                      {(tab === "Inventory" ? Object.keys(STATUS_LABEL) : INQUIRY_STATUSES).map(
                        (key) => (
                          <option key={key} value={key}>
                            {STATUS_LABEL[key] ?? key.replaceAll("_", " ")}
                          </option>
                        ),
                      )}
                    </select>
                  )}
                  {tab === "Inquiries" && (
                    <select
                      aria-label="Filter by type"
                      className="h-11 rounded-lg border bg-white px-3 text-sm"
                      value={kind}
                      onChange={(e) => setKind(e.target.value)}
                    >
                      <option value="">All types</option>
                      {Object.entries(INQUIRY_KINDS).map(([key, name]) => (
                        <option key={key} value={key}>
                          {name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {(overview || tab === "Inquiries") && (
                <section className="admin-list">
                  <header>
                    <h2>{overview ? "Latest inquiries" : "Inbox"}</h2>
                    {overview && <button onClick={() => go("Inquiries")}>View all →</button>}
                  </header>
                  {requests.slice(0, overview ? 5 : undefined).map((i) => (
                    <button key={i.id} onClick={() => setEdit({ kind: "inquiry", item: i })}>
                      <span className="hidden size-10 shrink-0 place-items-center rounded-full bg-secondary font-semibold sm:grid">
                        {i.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate">{i.name}</strong>
                        <small className="block truncate">
                          {INQUIRY_KINDS[i.kind] ?? i.kind} · {date.format(new Date(i.created_at))}
                        </small>
                      </span>
                      <Badge value={i.status} />
                      <ChevronRight size={16} />
                    </button>
                  ))}
                  {!requests.length && <p>No inquiries to show.</p>}
                </section>
              )}
              {(overview || tab === "Inventory") && (
                <section className="admin-list">
                  <header>
                    <h2>{overview ? "Recently updated" : "Listings"}</h2>
                    {overview && <button onClick={() => go("Inventory")}>View all →</button>}
                  </header>
                  {visible.slice(0, overview ? 5 : undefined).map((p) => {
                    const img = listingPhotos(p.images)[0];
                    return (
                      <button key={p.id} onClick={() => setEdit({ kind: "product", item: p })}>
                        {img ? (
                          <img
                            loading="lazy"
                            src={listingImageUrl(img)}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="size-12 shrink-0 rounded-lg object-cover sm:w-18"
                          />
                        ) : (
                          <Package className="mx-2" />
                        )}
                        <span className="min-w-0 flex-1">
                          <strong className="block truncate" dir="auto">
                            {p.title}
                          </strong>
                          <small className="block truncate">
                            {formatPrice(p)} {p.year && "· " + p.year}
                          </small>
                        </span>
                        {p.featured && (
                          <Star
                            size={15}
                            className="hidden fill-current text-amber-600 sm:block"
                            aria-label="Featured"
                          />
                        )}
                        <Badge value={p.status} />
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                  {!visible.length && <p>No listings found.</p>}
                </section>
              )}
              {tab === "Categories" && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {groups.map((c) => (
                    <button
                      key={c.id}
                      className="group overflow-hidden rounded-xl border bg-white text-left"
                      onClick={() => setEdit({ kind: "category", item: c })}
                    >
                      <img
                        src={categoryCover(c, products)}
                        alt=""
                        className="aspect-video w-full object-cover"
                      />
                      <span className="flex items-center justify-between gap-2 p-5">
                        <span>
                          <strong className="block wrap-anywhere">{c.name}</strong>
                          <span className="text-sm text-muted-foreground">
                            {products.filter((p) => p.category_id === c.id).length} listings
                          </span>
                        </span>
                        <ChevronRight size={18} />
                      </span>
                    </button>
                  ))}
                  {!groups.length && <p>No categories found.</p>}
                </div>
              )}
              {edit?.kind === "product" && (
                <ProductEditor item={edit.item} categories={categories} close={close} />
              )}
              {edit?.kind === "category" && <CategoryEditor item={edit.item} close={close} />}
              {edit?.kind === "inquiry" && (
                <InquiryEditor
                  item={edit.item}
                  product={products.find((p) => p.id === edit.item.product_id)}
                  close={close}
                />
              )}
              {edit?.kind === "settings" && (
                <SettingsEditor settings={data.settings} close={close} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
