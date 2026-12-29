import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import marketplaceService, { type ReferredStore } from "../../api/services/marketplace";
import usersService from "../../api/services/users";

/** Shown to agents on a store page: their own link, and what it has sold. */
export default function AgentStoreLink({ slug, name }: { slug: string; name: string }) {
  const [code, setCode] = useState("");
  const [sales, setSales] = useState<ReferredStore[] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    // Asked for here because older accounts get their code on first use.
    usersService.getMyReferrals().then((r) => live && setCode(r.referralCode)).catch(() => {});
    marketplaceService.referredSales().then((s) => live && setSales(s)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!code) return null;
  const link = `${window.location.origin}/store/${slug}?ref=${encodeURIComponent(code)}`;
  const mine = sales?.find((s) => s.storeSlug === slug);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* The link is on screen, so it can still be copied by hand. */
    }
  };

  return (
    <section className="mb-10 rounded-3xl bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-heading font-bold text-primary-dark text-lg">Recommend {name} to your clients</h2>
        <p className="mt-1 text-text-secondary text-sm">
          Send them your link. Orders they place at this store within 30 days are counted for you.
        </p>
        <p className="mt-2 text-primary-dark text-sm font-medium break-all select-all">{link}</p>
      </div>
      <div className="shrink-0 flex flex-wrap items-center gap-4">
        {sales && (
          <p className="text-sm text-text-secondary">
            <b className="font-heading text-primary-dark text-lg">{mine?.orders ?? 0}</b>{" "}
            {mine?.orders === 1 ? "order" : "orders"}
            {mine ? `, ₦${mine.salesNaira.toLocaleString("en-NG")} sold` : " so far"}
          </p>
        )}
        <button
          type="button"
          onClick={copy}
          className="h-11 px-5 rounded-full bg-primary text-white text-sm font-heading font-bold inline-flex items-center gap-2 hover:bg-primary-dark transition-colors"
        >
          <Copy className="h-4 w-4" aria-hidden />
          <span aria-live="polite">{copied ? "Copied" : "Copy my link"}</span>
        </button>
      </div>
    </section>
  );
}
