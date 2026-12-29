import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlignLeft, Banknote, Boxes, Check, ImagePlus, Layers, Package, PenLine, Tag, X } from "lucide-react";
import marketplaceService, { type ProductWithStore, type UpsertProductPayload } from "../../api/services/marketplace";
import { SPRING, nairaWords, scrollToField, toNumber, withCommas } from "../../lib/formKit";
import { Chip, Group, LiveArea, Note, RollingNaira, Segmented } from "../form/kit";
import { LiveField, SubmitButton } from "../Onboarding/live";
import ImageDrop from "./ImageDrop";

const BADGES = [
  { value: "", label: "None" },
  { value: "new", label: "New" },
  { value: "bestseller", label: "Bestseller" },
  { value: "sale", label: "Sale" },
];
const MAX_PHOTOS = 8;
const ORDER = ["coverImage", "name", "category", "price", "compareAt", "description"];

export default function ProductForm({
  initial,
  categories,
  onClose,
  onSaved,
}: {
  initial?: ProductWithStore;
  /** Categories already used in the store, offered as you type. */
  categories: string[];
  onClose: () => void;
  onSaved: (product: ProductWithStore) => void;
}) {
  const blank = {
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    price: initial ? withCommas(String(initial.priceNaira)) : "",
    compareAt: initial?.compareAtNaira ? withCommas(String(initial.compareAtNaira)) : "",
    category: initial?.category ?? "",
    coverImage: initial?.image ?? "",
    more: (initial?.gallery ?? []).filter((url) => url !== initial?.image),
    tag: (initial?.tag ?? "") as string,
    stock: initial?.stockQty != null ? String(initial.stockQty) : "",
    inStock: initial?.inStock ?? true,
    bulkEligible: initial?.bulkEligible ?? false,
  };
  const [form, setForm] = useState(blank);
  const [tries, setTries] = useState(0);
  const [uploads, setUploads] = useState(0);
  const uploading = uploads > 0;
  const setUploading = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");
  const [done, setDone] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const price = toNumber(form.price);
  const compareAt = toNumber(form.compareAt);
  const off = compareAt > price && price > 0 ? Math.round((1 - price / compareAt) * 100) : 0;

  const missing: Record<string, string> = {};
  if (!form.coverImage) missing.coverImage = "Add a photo of the product";
  if (!form.name.trim()) missing.name = "Give it a name";
  if (!form.category.trim()) missing.category = "Say where it belongs";
  if (!price) missing.price = "Enter the price";
  if (compareAt && compareAt <= price) missing.compareAt = "The old price should be higher than the price now";
  if (!form.description.trim()) missing.description = "Tell buyers about it";
  const nudge = (field: string) => (missing[field] ? tries : 0);
  const wrong = (field: string) => (tries ? missing[field] : undefined);
  const ready = !Object.keys(missing).length && !uploading;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    return () => {
      document.body.style.overflow = "";
      before?.focus?.();
    };
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const first = ORDER.find((f) => missing[f]);
    if (first) {
      setTries((n) => n + 1);
      scrollToField(first);
      return;
    }
    if (uploading) {
      setFailed("Your photo is still uploading. Give it a moment.");
      return;
    }
    setFailed("");
    setSaving(true);
    const payload: UpsertProductPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      priceNaira: price,
      category: form.category.trim(),
      coverImage: form.coverImage,
      gallery: form.more.length ? [form.coverImage, ...form.more] : [],
      inStock: form.inStock,
      bulkEligible: form.bulkEligible,
      // On an edit, null clears what was there before.
      compareAtNaira: compareAt || (initial ? null : undefined),
      stockQty: form.stock ? Number(form.stock) : initial ? null : undefined,
      tag: form.tag || (initial ? null : undefined),
    };
    try {
      onSaved(
        initial
          ? await marketplaceService.updateProduct(initial.id, payload)
          : await marketplaceService.createProduct(payload),
      );
      setDone(true);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setFailed((Array.isArray(msg) ? msg[0] : msg) ?? "That did not save. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const card = (
    <ProductPreview
      photo={form.coverImage}
      name={form.name}
      category={form.category}
      price={price}
      compareAt={off ? compareAt : 0}
      off={off}
      badge={BADGES.find((b) => b.value === form.tag && b.value)?.label ?? ""}
      inStock={form.inStock}
    />
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center bg-[#0b1d13]/70 backdrop-blur-sm sm:p-6"
    >
      <motion.div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-label={initial ? "Edit product" : "Add a product"}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !saving && JSON.stringify(form) === JSON.stringify(blank)) onClose();
          if (e.key !== "Tab") return;
          const stops = [...e.currentTarget.querySelectorAll<HTMLElement>("a,button,input,textarea")].filter(
            (el) => el.offsetParent && !el.hasAttribute("disabled"),
          );
          const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
          if (document.activeElement === edge || document.activeElement === sheet.current) {
            e.preventDefault();
            stops[e.shiftKey ? stops.length - 1 : 0]?.focus();
          }
        }}
        initial={{ y: 120, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="relative w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-t-[32px] sm:rounded-[32px] bg-white overflow-hidden outline-none"
      >
        <button
          type="button"
          aria-label="Close"
          disabled={saving}
          onClick={onClose}
          className="absolute z-10 top-4 right-4 w-11 h-11 rounded-full bg-[#f1f4ee] text-primary grid place-items-center hover:rotate-90 hover:bg-[#e4ecdf] transition-all duration-300"
        >
          <X className="w-5 h-5" />
        </button>

        {done ? (
          <div className="overflow-y-auto bg-[#0b1d13] px-6 py-12 flex flex-col items-center text-center">
            <motion.div
              initial={{ y: 90, scale: 0.7, rotate: -8, opacity: 0 }}
              animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 13 }}
              className="relative w-full max-w-[250px] text-left"
            >
              {card}
              <motion.span
                initial={{ scale: 0, rotate: -120 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ ...SPRING, delay: 0.5 }}
                className="absolute -top-4 -right-4 w-14 h-14 rounded-full bg-[#a3e635] text-[#12301c] grid place-items-center"
              >
                <Check className="w-7 h-7" strokeWidth={3} />
              </motion.span>
            </motion.div>
            <h2 className="mt-9 font-display text-[34px] leading-tight text-white">
              {initial ? "Changes " : "It’s on the "}
              <em className="text-[#a3e635]">{initial ? "saved" : "shelf"}</em>
            </h2>
            <p className="mt-2 text-[15px] text-white/70">
              {initial ? "Buyers see the new details now." : "Buyers can find it in the marketplace now."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={onClose} className="h-[52px] px-8 rounded-full bg-[#a3e635] text-[#12301c] font-heading font-bold hover:brightness-110 transition">
                Done
              </button>
              {!initial && (
                <button
                  type="button"
                  onClick={() => {
                    setForm({ ...blank, category: form.category });
                    setTries(0);
                    setDone(false);
                  }}
                  className="h-[52px] px-8 rounded-full bg-white/10 text-white font-heading font-bold hover:bg-white/20 transition-colors"
                >
                  Add another
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-[290px_minmax(0,1fr)] min-h-0 overflow-y-auto md:overflow-hidden">
            <div className="hidden md:flex flex-col justify-center bg-[#0b1d13] p-6">
              <motion.div initial={{ rotate: -5, opacity: 0, x: -30 }} animate={{ rotate: 0, opacity: 1, x: 0 }} transition={{ ...SPRING, delay: 0.12 }}>
                {card}
              </motion.div>
              <p className="mt-4 text-center text-[13.5px] text-white/70">What buyers will see</p>
            </div>

            <form noValidate onSubmit={save} className="p-5 sm:p-7 space-y-8 md:overflow-y-auto md:max-h-[94dvh]">
              <h2 className="pr-12 font-display text-[32px] leading-tight text-[#1a2120]">
                {initial ? "Edit " : "Add a "}
                <em className="text-primary">product</em>
              </h2>
              <Group title="What are you selling?" at={0}>
                <div data-field="coverImage">
                  <ImageDrop
                    label="Add a photo"
                    hint="Tap to choose, or drop it here"
                    shape="h-52"
                    value={form.coverImage}
                    onChange={(coverImage) => set({ coverImage })}
                    onBusy={setUploading}
                    nudge={nudge("coverImage")}
                    error={wrong("coverImage")}
                  />
                  {form.coverImage && (
                    <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {form.more.map((url, i) => (
                        <div key={url} className="relative h-24 rounded-[18px] overflow-hidden bg-[#e4ecdf]">
                          <img src={url} alt={`Photo ${i + 2}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            aria-label={`Remove photo ${i + 2}`}
                            onClick={() => set({ more: form.more.filter((u) => u !== url) })}
                            className="absolute top-1 right-1 w-9 h-9 rounded-full bg-black/60 text-white grid place-items-center"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {form.more.length < MAX_PHOTOS - 1 && (
                        <ImageDrop
                          compact
                          key={form.more.length}
                          label="Add another photo"
                          hint=""
                          shape="h-24"
                          value=""
                          onChange={(url) => setForm((f) => ({ ...f, more: [...f.more, url] }))}
                          onBusy={setUploading}
                        />
                      )}
                    </div>
                  )}
                </div>
                <div data-field="name">
                  <LiveField
                    label="Product name"
                    icon={PenLine}
                    maxLength={140}
                    value={form.name}
                    valid={!missing.name}
                    nudge={nudge("name")}
                    placeholder="Three-seater linen sofa"
                    onChange={(e) => set({ name: e.target.value })}
                  />
                  <Note bad>{wrong("name")}</Note>
                </div>
                <div data-field="category">
                  <LiveField
                    label="Category"
                    icon={Layers}
                    list="product-categories"
                    maxLength={80}
                    value={form.category}
                    valid={!missing.category}
                    nudge={nudge("category")}
                    placeholder="Living Room"
                    onChange={(e) => set({ category: e.target.value })}
                  />
                  <datalist id="product-categories">
                    {categories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  <Note bad>{wrong("category")}</Note>
                </div>
              </Group>

              <Group title="How much?" at={1}>
                <div className="grid sm:grid-cols-2 gap-3 items-start">
                  <div data-field="price">
                    <LiveField
                      label="Price (₦)"
                      icon={Banknote}
                      inputMode="numeric"
                      value={form.price}
                      valid={!missing.price}
                      nudge={nudge("price")}
                      placeholder="450,000"
                      onChange={(e) => set({ price: withCommas(e.target.value) })}
                    />
                    <Note bad={!price}>{price ? nairaWords(price) : wrong("price")}</Note>
                  </div>
                  <div data-field="compareAt">
                    <LiveField
                      label="Old price (optional)"
                      icon={Tag}
                      inputMode="numeric"
                      value={form.compareAt}
                      valid={off > 0}
                      nudge={nudge("compareAt")}
                      placeholder="520,000"
                      onChange={(e) => set({ compareAt: withCommas(e.target.value) })}
                    />
                    <Note bad={!off}>{off ? `Buyers see ${off}% off` : wrong("compareAt")}</Note>
                  </div>
                </div>
              </Group>

              <Group title="Tell buyers about it" at={2}>
                <div data-field="description">
                  <LiveArea
                    label="Description"
                    icon={AlignLeft}
                    maxLength={4000}
                    value={form.description}
                    valid={!missing.description}
                    nudge={nudge("description")}
                    placeholder="Size, material, colour, and how you deliver it."
                    onChange={(description) => set({ description })}
                  />
                  <Note bad>{wrong("description")}</Note>
                </div>
              </Group>

              <Group title="On the shelf" at={3}>
                <Segmented label="Badge" options={BADGES} value={form.tag} onChange={(tag) => set({ tag })} />
                <LiveField
                  label="How many you have (optional)"
                  icon={Boxes}
                  inputMode="numeric"
                  value={form.stock}
                  valid={!!form.stock}
                  placeholder="12"
                  onChange={(e) => {
                    const stock = e.target.value.replace(/\D/g, "").slice(0, 7);
                    // Typing a count says whether there is any left.
                    set(stock ? { stock, inStock: Number(stock) > 0 } : { stock });
                  }}
                />
                <Note>{form.stock ? "This goes down by itself when you sell" : ""}</Note>
                <div className="flex flex-wrap gap-2">
                  <Chip on={form.inStock} onClick={() => set({ inStock: !form.inStock })}>
                    In stock
                  </Chip>
                  <Chip on={form.bulkEligible} onClick={() => set({ bulkEligible: !form.bulkEligible })}>
                    Bulk pricing
                  </Chip>
                </div>
              </Group>

              <div>
                <SubmitButton
                  label={initial ? "Save changes" : "Add product"}
                  busyLabel="Saving your product"
                  ready={ready}
                  busy={saving}
                />
                <Note bad>{failed}</Note>
              </div>
            </form>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function ProductPreview({
  photo,
  name,
  category,
  price,
  compareAt,
  off,
  badge,
  inStock,
}: {
  photo: string;
  name: string;
  category: string;
  price: number;
  compareAt: number;
  off: number;
  badge: string;
  inStock: boolean;
}) {
  return (
    <div className="rounded-[28px] bg-white p-2.5" role="group" aria-label="Preview of your product">
      <div className="relative aspect-square rounded-[20px] overflow-hidden bg-[#e4ecdf]">
        <AnimatePresence initial={false}>
          {photo ? (
            <motion.img
              key={photo}
              src={photo}
              alt=""
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: inStock ? 1 : 0.55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <motion.span key="none" exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center text-[#8fb39f]">
              <motion.span animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
                {name ? <ImagePlus className="w-12 h-12" strokeWidth={1.5} /> : <Package className="w-12 h-12" strokeWidth={1.5} />}
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          <AnimatePresence mode="popLayout">
            {[badge, off ? `-${off}%` : "", inStock ? "" : "Out of stock"].filter(Boolean).map((text) => (
              <motion.span
                key={text}
                layout
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={SPRING}
                className="h-7 px-3 rounded-full bg-[#a3e635] text-[#12301c] flex items-center font-heading font-bold text-xs"
              >
                {text}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <div className="px-1.5 pt-3 pb-1.5">
        <p className="min-h-4 text-[13px] text-[#5d655e] truncate">{category || <Blank wide="w-1/3" />}</p>
        <p className="mt-1 min-h-5 font-heading font-semibold text-[15.5px] leading-snug text-[#1a2120] line-clamp-2">{name || <Blank wide="w-4/5" />}</p>
        <p className={`mt-1.5 font-heading font-bold text-[20px] ${price ? "text-primary" : "text-[#b9c2b8]"}`}>
          <RollingNaira value={price} />
          {compareAt > 0 && (
            <s className="ml-2 font-medium text-[13.5px] text-[#767d76]">₦{compareAt.toLocaleString("en-NG")}</s>
          )}
        </p>
      </div>
    </div>
  );
}

const Blank = ({ wide }: { wide: string }) => <span className={`inline-block h-3 rounded-full bg-[#eef1eb] ${wide}`} />;
