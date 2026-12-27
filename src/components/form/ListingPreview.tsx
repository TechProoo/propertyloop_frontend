import { AnimatePresence, motion } from "framer-motion";
import { Bath, Bed, Home, MapPin, Maximize } from "lucide-react";
import { SPRING } from "../../lib/formKit";
import { RollingNaira } from "./kit";

export type Draft = {
  photo?: string;
  photoCount: number;
  status: string;
  price: number;
  per: string;
  title: string;
  area: string;
  beds: number;
  baths: number;
  size: string;
};

/** The buyer's card, building itself as the form is filled in. */
export default function ListingPreview({ draft, compact = false }: { draft: Draft; compact?: boolean }) {
  const facts = [
    { key: "beds", show: draft.beds > 0, icon: Bed, text: `${draft.beds} bed` },
    { key: "baths", show: draft.baths > 0, icon: Bath, text: `${draft.baths} bath` },
    { key: "size", show: !!draft.size, icon: Maximize, text: `${draft.size} m²` },
  ].filter((f) => f.show);

  return (
    <div
      aria-label="Preview of your listing"
      role="group"
      className={`overflow-hidden bg-white shadow-[0_18px_44px_rgba(11,29,19,0.14)] ${compact ? "flex rounded-[24px] p-2.5 gap-3.5" : "rounded-[30px] p-3"}`}
    >
      <div className={`relative overflow-hidden shrink-0 bg-[#e4ecdf] ${compact ? "w-28 rounded-[18px]" : "aspect-[4/3] rounded-[22px]"}`}>
        <AnimatePresence initial={false}>
          {draft.photo ? (
            <motion.img
              key={draft.photo}
              src={draft.photo}
              alt=""
              initial={{ scale: 1.25, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <motion.span key="none" exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center text-[#8fb39f]">
              <motion.span animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
                <Home className={compact ? "w-8 h-8" : "w-14 h-14"} strokeWidth={1.5} />
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
        {!compact && (
          <>
            <Swap id={draft.status} className="absolute top-3 left-3 h-8 px-3.5 rounded-full bg-white flex items-center font-heading font-bold text-[13px] text-primary" />
            {draft.photoCount > 1 && (
              <Swap id={`${draft.photoCount} photos`} className="absolute bottom-3 right-3 h-7 px-3 rounded-full bg-black/55 text-white flex items-center font-heading font-semibold text-xs" />
            )}
          </>
        )}
      </div>

      <div className={`min-w-0 flex-1 ${compact ? "py-1.5" : "px-2.5 pt-4 pb-2.5"}`}>
        <p className={`font-heading font-bold ${compact ? "text-[18px]" : "text-[24px]"} ${draft.price ? "text-primary" : "text-[#b9c2b8]"}`}>
          <RollingNaira value={draft.price} />
          {draft.price > 0 && draft.per && <span className="text-[14px] font-medium text-[#5d655e]"> {draft.per}</span>}
        </p>
        <Line text={draft.title} blank="w-4/5 h-4" className="mt-1 font-heading font-semibold text-[15.5px] leading-snug text-[#1a2120] line-clamp-2" />
        <Line
          text={draft.area}
          blank="w-1/2 h-3"
          icon
          className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-[#5d655e]"
        />
        {!compact && (
          <motion.div layout className="mt-3 flex flex-wrap gap-2 min-h-8">
            <AnimatePresence mode="popLayout">
              {facts.map(({ key, icon: Icon, text }) => (
                <motion.span
                  key={key}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={SPRING}
                  className="h-8 px-3 rounded-full bg-[#f1f4ee] flex items-center gap-1.5 font-heading font-semibold text-[13px] text-[#4d524f]"
                >
                  <Icon className="w-3.5 h-3.5 text-primary" />
                  {text}
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function Line({ text, blank, icon, className }: { text: string; blank: string; icon?: boolean; className: string }) {
  if (!text.trim()) return <span className={`block mt-2.5 rounded-full bg-[#eef1eb] ${blank}`} />;
  return (
    <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={className}>
      {icon && <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />}
      <span className={icon ? "truncate" : undefined}>{text}</span>
    </motion.p>
  );
}

/** A tag that flips over when its words change. */
function Swap({ id, className }: { id: string; className: string }) {
  return (
    <motion.span key={id} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={SPRING} className={className}>
      {id}
    </motion.span>
  );
}
