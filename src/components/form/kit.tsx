// Moving parts shared by the "post a property" and "post a product" forms.
// The text fields, house and button come from the sign-up form (Onboarding/live).
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { AlertCircle, Camera, Check, Minus, Plus, X, type LucideIcon } from "lucide-react";
import { SPRING } from "../../lib/formKit";
import { Shake } from "../Onboarding/live";

const LIME = "#a3e635";

/** A naira amount that rolls to its new value. */
export function RollingNaira({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const run = animate(from.current, value, {
      duration: 0.5,
      ease: "easeOut",
      onUpdate: (v) => {
        from.current = v;
        setShown(v);
      },
    });
    return () => run.stop();
  }, [value]);
  return <>₦{Math.round(shown).toLocaleString("en-NG")}</>;
}

/** Slides its line of help or error text in and out under a field. */
export function Note({ children, bad = false }: { children?: ReactNode; bad?: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.p
          key={bad ? "bad" : "ok"}
          role={bad ? "alert" : undefined}
          initial={{ height: 0, opacity: 0, y: -6 }}
          animate={{ height: "auto", opacity: 1, y: 0 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className={`overflow-hidden pl-4 text-[13px] font-heading font-medium ${bad ? "text-red-600" : "text-[#5d655e]"}`}
        >
          <span className="flex items-center gap-1.5 pt-1.5">
            {bad && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
            {children}
          </span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Children rise in one after another. */
export function Group({ title, hint, at = 0, children }: { title: string; hint?: string; at?: number; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING, delay: 0.06 + at * 0.07 }}
    >
      <h3 className="font-heading font-bold text-[17px] text-[#1a2120]">{title}</h3>
      {hint && <p className="mt-0.5 text-[13.5px] text-[#5d655e]">{hint}</p>}
      <div className="mt-3.5 space-y-3">{children}</div>
    </motion.section>
  );
}

/** Pick one; the dark pill slides to it. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex p-1.5 rounded-[22px] bg-[#f1f4ee]">
      {options.map(({ value: v, label: text, icon: Icon }) => {
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={`relative flex-1 min-w-0 h-[52px] rounded-[18px] font-heading font-semibold text-[14px] sm:text-[15px] transition-colors duration-300 ${
              on ? "text-white" : "text-[#4d524f] hover:text-primary"
            }`}
          >
            {on && (
              <motion.span
                layoutId={id}
                transition={SPRING}
                className="absolute inset-0 rounded-[18px] bg-[#0b1d13] shadow-[0_8px_18px_rgba(11,29,19,0.22)]"
              />
            )}
            <span className="relative flex items-center justify-center gap-2">
              {Icon && (
                <motion.span animate={{ scale: on ? 1.12 : 1, rotate: on ? [0, -14, 10, 0] : 0 }} transition={{ duration: 0.4 }}>
                  <Icon className="w-[18px] h-[18px]" style={on ? { color: LIME } : undefined} />
                </motion.span>
              )}
              <span className="truncate">{text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** A choice that pops when picked and grows a tick. */
export function Chip({
  on,
  onClick,
  icon: Icon,
  children,
}: {
  on: boolean;
  onClick: () => void;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      animate={{ scale: on ? [1, 1.08, 1] : 1 }}
      transition={{ duration: 0.28 }}
      className={`h-11 px-4 rounded-full inline-flex items-center font-heading font-semibold text-[14px] transition-colors duration-200 ${
        on ? "bg-primary text-white" : "bg-[#f1f4ee] text-[#4d524f] hover:bg-[#e4ecdf] hover:text-primary"
      }`}
    >
      {Icon && <Icon className="w-4 h-4 mr-2" />}
      {children}
      <motion.span
        aria-hidden
        initial={false}
        animate={{ width: on ? 22 : 0, opacity: on ? 1 : 0, scale: on ? 1 : 0 }}
        transition={SPRING}
        className="overflow-hidden flex justify-end"
      >
        <Check className="w-4 h-4 shrink-0" style={{ color: LIME }} strokeWidth={3} />
      </motion.span>
    </motion.button>
  );
}

/** Plus and minus, with the number rolling the way it is going. */
export function Stepper({
  label,
  icon: Icon,
  value,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  value: number;
  onChange: (n: number) => void;
}) {
  const [way, setWay] = useState(1);
  const go = (by: number) => {
    setWay(by);
    onChange(Math.max(0, value + by));
  };
  return (
    <div className="flex items-center h-[66px] rounded-[22px] bg-[#f1f4ee] pl-3 pr-2.5" role="group" aria-label={label}>
      <span
        className={`w-10 h-10 shrink-0 rounded-full grid place-items-center transition-colors duration-300 ${value ? "bg-primary text-white" : "bg-white text-primary"}`}
      >
        <Icon className="w-[18px] h-[18px]" />
      </span>
      <span className="ml-3 flex-1 min-w-0 truncate font-heading font-semibold text-[15px] text-[#4d524f]">{label}</span>
      <RoundButton label={`Fewer ${label.toLowerCase()}`} onClick={() => go(-1)} disabled={!value}>
        <Minus className="w-4 h-4" />
      </RoundButton>
      <span aria-live="polite" className="relative w-9 h-8 overflow-hidden text-center font-heading font-bold text-[20px] leading-8 text-[#1a2120]">
        <AnimatePresence initial={false} custom={way}>
          <motion.span
            key={value}
            custom={way}
            variants={{
              in: (d: number) => ({ y: d * 26, opacity: 0 }),
              on: { y: 0, opacity: 1 },
              out: (d: number) => ({ y: d * -26, opacity: 0 }),
            }}
            initial="in"
            animate="on"
            exit="out"
            transition={SPRING}
            className="absolute inset-0"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <RoundButton label={`More ${label.toLowerCase()}`} onClick={() => go(1)}>
        <Plus className="w-4 h-4" />
      </RoundButton>
    </div>
  );
}

function RoundButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.82 }}
      className="w-10 h-10 shrink-0 rounded-full bg-white text-primary grid place-items-center hover:bg-primary hover:text-white transition-colors disabled:opacity-40 disabled:pointer-events-none"
    >
      {children}
    </motion.button>
  );
}

/** The tall version of LiveField. */
export function LiveArea({
  label,
  icon: Icon,
  value,
  valid,
  nudge = 0,
  onChange,
  placeholder,
  maxLength,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  valid: boolean;
  nudge?: number;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
}) {
  const [focused, setFocused] = useState(false);
  const wrong = nudge > 0 && !valid && !focused;
  const id = useId();
  return (
    <Shake nudge={nudge}>
      <div
        className={`rounded-[22px] p-3 ring-[1.5px] ring-inset transition-all duration-300 ${
          wrong
            ? "bg-[#f1f4ee] ring-red-400"
            : focused
              ? "bg-white ring-primary shadow-[0_12px_28px_rgba(31,111,67,0.16)]"
              : "bg-[#f1f4ee] ring-transparent hover:bg-[#eaf0e6]"
        }`}
      >
        <div className="flex items-center gap-3">
          <Badge icon={Icon} good={valid} focused={focused} />
          <label htmlFor={id} className={`font-heading font-semibold text-[14px] transition-colors ${focused ? "text-primary" : "text-[#5d655e]"}`}>
            {label}
          </label>
        </div>
        <textarea
          id={id}
          rows={4}
          value={value}
          maxLength={maxLength}
          aria-invalid={wrong}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full px-2 bg-transparent outline-none resize-none font-heading font-medium text-base leading-relaxed text-[#1a2120] placeholder:text-[#a3aaa3]"
        />
      </div>
    </Shake>
  );
}

/** The round icon that turns into a tick once the answer is good. */
export function Badge({ icon: Icon, good, focused = false }: { icon: LucideIcon; good: boolean; focused?: boolean }) {
  return (
    <span
      aria-hidden
      className={`w-10 h-10 shrink-0 rounded-full grid place-items-center overflow-hidden transition-colors duration-300 ${
        good ? "bg-primary text-white" : focused ? "bg-[#0b1d13]" : "bg-white text-primary"
      }`}
      style={!good && focused ? { color: LIME } : undefined}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={good ? "ok" : "icon"}
          initial={{ scale: 0, rotate: -70 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={SPRING}
        >
          {good ? <Check className="w-5 h-5" strokeWidth={3} /> : <Icon className="w-[18px] h-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Drop photos on it or tap it. Each one lands with a little bounce. */
export function PhotoDrop({
  photos,
  max,
  nudge = 0,
  onFiles,
  onRemove,
  onCover,
}: {
  photos: string[];
  max: number;
  nudge?: number;
  onFiles: (files: File[]) => void;
  onRemove: (index: number) => void;
  onCover: (index: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const room = photos.length < max;
  return (
    <Shake nudge={nudge}>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/*"
        aria-label="Add photos"
        className="hidden"
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          onFiles(Array.from(e.dataTransfer.files));
        }}
        animate={{ scale: over ? 1.015 : 1 }}
        className={`rounded-[26px] p-3 border-2 border-dashed transition-colors duration-300 ${
          over ? "border-primary bg-[#e3f3d3]" : nudge > 0 && !photos.length ? "border-red-400 bg-[#f1f4ee]" : "border-[#cfd8cb] bg-[#f1f4ee]"
        }`}
      >
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          <AnimatePresence mode="popLayout">
            {photos.map((src, i) => (
              <motion.div
                key={src}
                layout
                initial={{ opacity: 0, y: -46, scale: 0.7, rotate: i % 2 ? 9 : -9 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ ...SPRING, delay: Math.min(i, 4) * 0.03 }}
                className={`group relative overflow-hidden rounded-[18px] ${i === 0 ? "col-span-2 row-span-2" : "aspect-square"}`}
              >
                <img src={src} alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => onRemove(i)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/55 text-white grid place-items-center hover:bg-black/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                {i === 0 ? (
                  <span className="absolute bottom-2 left-2 h-7 px-3 rounded-full flex items-center font-heading font-bold text-xs text-[#12301c]" style={{ background: LIME }}>
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCover(i)}
                    className="absolute bottom-2 left-2 h-7 px-2 whitespace-nowrap rounded-full bg-white/90 font-heading font-semibold text-[11px] text-primary sm:opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    Make cover
                  </button>
                )}
              </motion.div>
            ))}
            {room && (
              <motion.button
                key="add"
                layout
                type="button"
                onClick={() => input.current?.click()}
                whileTap={{ scale: 0.96 }}
                transition={SPRING}
                className={`group rounded-[18px] bg-white text-primary flex flex-col items-center justify-center gap-2 font-heading font-semibold ${
                  photos.length ? "aspect-square text-[13px]" : "col-span-full py-12 text-[16px]"
                }`}
              >
                <motion.span
                  animate={photos.length ? {} : { y: [0, -7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className={`rounded-full grid place-items-center bg-[#0b1d13] ${photos.length ? "w-10 h-10" : "w-16 h-16"}`}
                  style={{ color: LIME }}
                >
                  {photos.length ? <Plus className="w-5 h-5" /> : <Camera className="w-7 h-7" />}
                </motion.span>
                {photos.length ? "Add more" : over ? "Drop them here" : "Add your photos"}
                {!photos.length && (
                  <span className="font-normal text-[13.5px] text-[#5d655e]">Tap to choose, or drop them here. Up to {max}.</span>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </Shake>
  );
}
