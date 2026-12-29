import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlignLeft, CalendarDays, ExternalLink, Mail, MapPin, Megaphone, Palette, Percent, Phone, Quote, Store as StoreIcon, Ticket, Truck } from "lucide-react";
import marketplaceService, { type UpsertStorePayload } from "../../api/services/marketplace";
import type { Storefront } from "../../data/storefronts";
import { SPRING, scrollToField, toNumber, withCommas } from "../../lib/formKit";
import { toast } from "../../lib/toast";
import { Chip, Group, LiveArea, Note } from "../form/kit";
import { HouseLights, LiveField, Shake, SubmitButton } from "../Onboarding/live";
import ImageDrop from "./ImageDrop";
import { STORE_CATEGORIES } from "../../lib/storeCategories";

const ORDER = ["banner", "logo", "name", "category", "tagline", "phone", "email", "fee", "freeFrom", "accent", "promo"];

export default function StoreForm({ store, onSaved }: { store: Storefront | null; onSaved: (s: Storefront) => void }) {
  const old = store?.promo as Storefront["promo"] | null | undefined;
  const [form, setForm] = useState({
    name: store?.name ?? "",
    tagline: store?.tagline ?? "",
    bio: store?.bio ?? "",
    logo: store?.logo ?? "",
    banner: store?.banner ?? "",
    accent: store?.accent ?? "#2b4e3b",
    category: store?.category ?? "",
    location: store?.location ?? "",
    phone: store?.phone ?? "",
    email: store?.email ?? "",
    established: store?.established ?? "",
    areas: (store?.deliveryAreas ?? []).join(", "),
    // A new store has to say what it charges; saved ones start from their price.
    fee: store ? withCommas(String(store.deliveryFeeNaira ?? 5000)) : "",
    freeFrom: store?.freeDeliveryFrom ? withCommas(String(store.freeDeliveryFrom)) : "",
    promoPercent: old?.percentOff ? String(old.percentOff) : "",
    promoTitle: old?.title ?? "",
    promoSubtitle: old?.subtitle ?? "",
    promoCode: old?.code ?? "",
  });
  const [tries, setTries] = useState(0);
  const [uploads, setUploads] = useState(0);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const onBusy = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));

  const missing: Record<string, string> = {};
  if (!form.banner) missing.banner = "Add a banner";
  if (!form.logo) missing.logo = "Add a logo";
  if (!form.name.trim()) missing.name = "Name your store";
  if (!form.category) missing.category = "Pick what you mostly sell";
  if (!form.tagline.trim()) missing.tagline = "Write one line about your store";
  if (!form.phone.trim()) missing.phone = "Enter a phone number buyers can call";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) missing.email = "Enter an email buyers can write to";
  if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(form.accent)) missing.accent = "Use a colour code like #2b4e3b";
  if (!form.fee) missing.fee = "Enter what you charge, or 0 if delivery is free";
  const fee = toNumber(form.fee);
  const freeFrom = toNumber(form.freeFrom);
  const percent = Number(form.promoPercent) || 0;
  const hasPromo = !!(form.promoTitle.trim() || form.promoCode.trim() || form.promoPercent || form.promoSubtitle.trim());
  if (hasPromo && !(form.promoTitle.trim() && form.promoCode.trim() && percent >= 1 && percent <= 90))
    missing.promo = "A promotion needs a title, a code, and a discount from 1% to 90%";
  const nudge = (field: string) => (missing[field] ? tries : 0);
  const wrong = (field: string) => (tries ? missing[field] : undefined);
  const lit = [
    !missing.banner && !missing.logo,
    !missing.name && !missing.category,
    !missing.tagline,
    !missing.phone && !missing.email,
  ];
  // Keep a category that is not in the list, so saving does not change it.
  const categories = form.category && !STORE_CATEGORIES.includes(form.category) ? [form.category, ...STORE_CATEGORIES] : STORE_CATEGORIES;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const first = ORDER.find((f) => missing[f]);
    if (first) {
      setTries((n) => n + 1);
      scrollToField(first);
      return;
    }
    if (uploads) {
      setFailed("Your photo is still uploading. Give it a moment.");
      return;
    }
    setFailed("");
    setSaving(true);
    const payload: UpsertStorePayload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      bio: form.bio.trim() || form.tagline.trim(),
      logo: form.logo,
      banner: form.banner,
      accent: form.accent,
      category: form.category,
      location: form.location.trim() || "Nigeria",
      phone: form.phone.trim(),
      email: form.email.trim(),
      established: form.established,
      responseTime: store?.responseTime ?? "within a day",
      deliveryAreas: form.areas
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      deliveryFeeNaira: fee,
      freeDeliveryFrom: fee && freeFrom ? freeFrom : null,
      promo: hasPromo
        ? {
            title: form.promoTitle.trim(),
            subtitle: form.promoSubtitle.trim(),
            code: form.promoCode.trim().toUpperCase(),
            percentOff: percent,
          }
        : null,
    };
    try {
      onSaved(await marketplaceService.upsertMyStore(payload));
      toast.success(store ? "Storefront saved." : "Your store is open.");
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setFailed((Array.isArray(msg) ? msg[0] : msg) ?? "That did not save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_330px] gap-5 items-start">
      <form noValidate onSubmit={save} className="min-w-0 rounded-[32px] bg-white p-5 sm:p-8 space-y-9">
        {!store && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="rounded-[26px] bg-[#0b1d13] text-white p-6 flex items-center justify-between gap-4"
          >
            <div>
              <h2 className="font-display text-[30px] leading-tight">
                Open your <em className="text-[#a3e635]">store</em>
              </h2>
              <p className="mt-1.5 text-[14.5px] text-white/70">Save this, then add your first product.</p>
            </div>
            <HouseLights lit={lit} />
          </motion.div>
        )}

        <Group title="How it looks" at={0}>
          <div className="grid sm:grid-cols-[minmax(0,1fr)_180px] gap-3 items-start">
            <div data-field="banner">
              <ImageDrop label="Add a banner" hint="A wide photo of your work or shop" shape="h-[180px]" value={form.banner} onChange={(banner) => set({ banner })} onBusy={onBusy} nudge={nudge("banner")} error={wrong("banner")} />
            </div>
            <div data-field="logo">
              <ImageDrop label="Add a logo" hint="Square is best" shape="h-[180px]" value={form.logo} onChange={(logo) => set({ logo })} onBusy={onBusy} nudge={nudge("logo")} error={wrong("logo")} />
            </div>
          </div>
        </Group>

        <Group title="What you sell" at={1}>
          <div data-field="name">
            <LiveField label="Store name" icon={StoreIcon} maxLength={80} value={form.name} valid={!missing.name} nudge={nudge("name")} placeholder="Casa Nova Interiors" onChange={(e) => set({ name: e.target.value })} />
            <Note bad>{wrong("name")}</Note>
          </div>
          <div data-field="category">
            <Shake nudge={nudge("category")}>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <Chip key={c} on={form.category === c} onClick={() => set({ category: c })}>
                    {c}
                  </Chip>
                ))}
              </div>
            </Shake>
            <Note bad>{wrong("category")}</Note>
          </div>
          <div data-field="tagline">
            <LiveField label="Tagline" icon={Quote} maxLength={160} value={form.tagline} valid={!missing.tagline} nudge={nudge("tagline")} placeholder="Handmade furniture for small homes" onChange={(e) => set({ tagline: e.target.value })} />
            <Note bad>{wrong("tagline")}</Note>
          </div>
          <LiveArea label="About your store (optional)" icon={AlignLeft} maxLength={2000} value={form.bio} valid={!!form.bio.trim()} placeholder="Who you are, what you sell, and how you deliver." onChange={(bio) => set({ bio })} />
        </Group>

        <Group title="How buyers reach you" at={2}>
          <div className="grid sm:grid-cols-2 gap-3 items-start">
            <div data-field="phone">
              <LiveField label="Phone" icon={Phone} type="tel" autoComplete="tel" maxLength={40} value={form.phone} valid={!missing.phone} nudge={nudge("phone")} placeholder="0803 123 4567" onChange={(e) => set({ phone: e.target.value })} />
              <Note bad>{wrong("phone")}</Note>
            </div>
            <div data-field="email">
              <LiveField label="Public email" icon={Mail} type="email" autoComplete="email" maxLength={160} value={form.email} valid={!missing.email} nudge={nudge("email")} placeholder="orders@yourstore.ng" onChange={(e) => set({ email: e.target.value })} />
              <Note bad>{wrong("email")}</Note>
            </div>
            <LiveField label="Location (optional)" icon={MapPin} maxLength={120} value={form.location} valid={!!form.location.trim()} placeholder="Lekki Phase 1, Lagos" onChange={(e) => set({ location: e.target.value })} />
            <LiveField label="Year you started (optional)" icon={CalendarDays} inputMode="numeric" value={form.established} valid={form.established.length === 4} placeholder="2021" onChange={(e) => set({ established: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
          </div>
        </Group>

        <Group title="Delivery" hint="You deliver, and all of the delivery money is yours." at={3}>
          <div className="grid sm:grid-cols-2 gap-3 items-start">
            <div data-field="fee">
              <LiveField label="Delivery price per order (₦)" icon={Truck} inputMode="numeric" value={form.fee} valid={!missing.fee} nudge={nudge("fee")} placeholder="5,000" onChange={(e) => set({ fee: withCommas(e.target.value).slice(0, 9) })} />
              <Note bad={!!missing.fee}>{wrong("fee") || (form.fee && !fee ? "Buyers see “Free delivery”" : "")}</Note>
            </div>
            {fee > 0 && (
              <div data-field="freeFrom">
                <LiveField label="Free from (₦, optional)" icon={Truck} inputMode="numeric" value={form.freeFrom} valid={!!freeFrom} placeholder="250,000" onChange={(e) => set({ freeFrom: withCommas(e.target.value).slice(0, 13) })} />
                <Note>{freeFrom ? `You cover delivery on orders of ₦${freeFrom.toLocaleString("en-NG")} or more` : ""}</Note>
              </div>
            )}
          </div>
          <div>
            <LiveField label="Where you deliver (optional)" icon={Truck} value={form.areas} valid={!!form.areas.trim()} placeholder="Lekki, Ikoyi, Nationwide" onChange={(e) => set({ areas: e.target.value })} />
            <Note>{form.areas.trim() && "Put a comma between places"}</Note>
          </div>
        </Group>

        <Group title="Colour" hint="Used on your store page." at={4}>
          <div data-field="accent">
            <div className="flex gap-2.5">
              <label className="relative w-[66px] h-[66px] shrink-0 rounded-[22px] overflow-hidden cursor-pointer transition-colors duration-300" style={{ background: missing.accent ? "#f1f4ee" : form.accent }}>
                <input type="color" aria-label="Pick a colour" value={/^#[\da-f]{6}$/i.test(form.accent) ? form.accent : "#2b4e3b"} onChange={(e) => set({ accent: e.target.value })} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              </label>
              <div className="flex-1 min-w-0">
                <LiveField label="Colour code" icon={Palette} maxLength={7} value={form.accent} valid={!missing.accent} nudge={nudge("accent")} placeholder="#2b4e3b" onChange={(e) => set({ accent: e.target.value.trim() })} />
              </div>
            </div>
            <Note bad>{wrong("accent")}</Note>
          </div>
        </Group>

        <Group title="Promotion (optional)" hint="Buyers type the code at checkout. The discount comes out of your price." at={5}>
          <div data-field="promo">
            <div className="grid sm:grid-cols-2 gap-3">
              <LiveField label="Title" icon={Megaphone} value={form.promoTitle} valid={!!form.promoTitle.trim()} nudge={!form.promoTitle.trim() ? nudge("promo") : 0} placeholder="Move-in season" onChange={(e) => set({ promoTitle: e.target.value })} />
              <LiveField label="Code" icon={Ticket} value={form.promoCode} valid={!!form.promoCode.trim()} nudge={!form.promoCode.trim() ? nudge("promo") : 0} placeholder="MOVEIN25" onChange={(e) => set({ promoCode: e.target.value.toUpperCase() })} />
              <LiveField label="Discount (%)" icon={Percent} inputMode="numeric" value={form.promoPercent} valid={percent >= 1 && percent <= 90} nudge={percent < 1 || percent > 90 ? nudge("promo") : 0} placeholder="10" onChange={(e) => set({ promoPercent: e.target.value.replace(/\D/g, "").slice(0, 2) })} />
              <div>
                <LiveField label="Short note" icon={Quote} value={form.promoSubtitle} valid={!!form.promoSubtitle.trim()} placeholder="On everything this month" onChange={(e) => set({ promoSubtitle: e.target.value })} />
              </div>
            </div>
            <Note bad>{wrong("promo")}</Note>
          </div>
        </Group>

        <div>
          <SubmitButton label={store ? "Save storefront" : "Open my store"} busyLabel="Saving your storefront" ready={!Object.keys(missing).length && !uploads} busy={saving} />
          <Note bad>{failed}</Note>
        </div>
      </form>

      <motion.aside initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ ...SPRING, delay: 0.15 }} className="order-first lg:order-none lg:sticky lg:top-28 min-w-0">
        <div className="rounded-[28px] bg-white p-2.5 shadow-[0_18px_44px_rgba(11,29,19,0.12)]" role="group" aria-label="Preview of your store">
          <div className="relative h-32 rounded-[20px] overflow-hidden transition-colors duration-500" style={{ background: missing.accent ? "#e4ecdf" : form.accent }}>
            <AnimatePresence>
              {form.banner && <motion.img key={form.banner} src={form.banner} alt="" initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 w-full h-full object-cover" />}
            </AnimatePresence>
          </div>
          <div className="px-3 pb-3">
            <motion.span key={form.logo || "none"} initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={SPRING} className="relative -mt-8 w-16 h-16 rounded-[20px] overflow-hidden ring-4 ring-white bg-[#e4ecdf] text-primary grid place-items-center">
              {form.logo ? <img src={form.logo} alt="" className="w-full h-full object-cover" /> : <StoreIcon className="w-7 h-7" />}
            </motion.span>
            <p className={`mt-2.5 font-display text-[23px] leading-tight break-words ${form.name ? "text-[#1a2120]" : "text-[#7f857f]"}`}>{form.name || "Your store"}</p>
            <p className="mt-1 text-[14px] text-[#5d655e] break-words">{form.tagline || "Your tagline goes here"}</p>
            <AnimatePresence mode="popLayout">
              {form.category && (
                <motion.span key={form.category} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING} className="mt-3 inline-flex items-center h-8 px-3.5 rounded-full bg-[#e3f3d3] font-heading font-semibold text-[13px] text-primary">
                  {form.category}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        {store && (
          <Link to={`/store/${store.slug}`} target="_blank" className="mt-4 h-[52px] rounded-full bg-[#0b1d13] text-white font-heading font-bold text-[15px] flex items-center justify-center gap-2 hover:bg-primary transition-colors">
            View my storefront <ExternalLink className="w-4 h-4" />
          </Link>
        )}
      </motion.aside>
    </div>
  );
}
