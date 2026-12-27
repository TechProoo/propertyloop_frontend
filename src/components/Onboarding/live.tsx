// The moving parts of the sign-up form. Same ideas as the app's components/form.
import { forwardRef, useEffect, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff, type LucideIcon } from "lucide-react";

const SPRING = { type: "spring", stiffness: 380, damping: 22 } as const;
const LIME = "#a3e635";

/** Shakes its children each time `nudge` goes up. */
export function Shake({ nudge, children }: { nudge: number; children: ReactNode }) {
  const controls = useAnimationControls();
  useEffect(() => {
    if (nudge) controls.start({ x: [0, -9, 8, -5, 3, 0], transition: { duration: 0.42 } });
  }, [nudge, controls]);
  return <motion.div animate={controls}>{children}</motion.div>;
}

interface LiveFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value"> {
  label: string;
  icon: LucideIcon;
  value: string;
  valid: boolean;
  /** Go up by one each time this field blocks the form. */
  nudge?: number;
  secure?: boolean;
}

export const LiveField = forwardRef<HTMLInputElement, LiveFieldProps>(function LiveField(
  { label, icon: Icon, value, valid, nudge = 0, secure, placeholder, id, onFocus, onBlur, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const lifted = focused || value.length > 0;
  const wrong = nudge > 0 && !valid && !focused;
  const inputId = id ?? `f-${label.toLowerCase().replace(/\W+/g, "-")}`;

  return (
    <Shake nudge={nudge}>
      <div
        className={`relative flex items-center h-[66px] rounded-[22px] pl-3 pr-4 ring-[1.5px] ring-inset transition-all duration-300 ${
          wrong
            ? "bg-[#f1f4ee] ring-red-400"
            : focused
              ? "bg-white ring-primary shadow-[0_12px_28px_rgba(31,111,67,0.16)] -translate-y-0.5"
              : "bg-[#f1f4ee] ring-transparent hover:bg-[#eaf0e6]"
        }`}
      >
        <span
          aria-hidden
          className={`relative w-10 h-10 shrink-0 rounded-full grid place-items-center overflow-hidden transition-colors duration-300 ${
            valid ? "bg-primary text-white" : focused ? "bg-[#0b1d13]" : "bg-white text-primary"
          }`}
          style={!valid && focused ? { color: LIME } : undefined}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={valid ? "ok" : "icon"}
              initial={{ scale: 0, rotate: -70 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={SPRING}
            >
              {valid ? <Check className="w-5 h-5" strokeWidth={3} /> : <Icon className="w-[18px] h-[18px]" />}
            </motion.span>
          </AnimatePresence>
        </span>
        <div className="relative flex-1 min-w-0 h-full ml-3">
          <motion.label
            htmlFor={inputId}
            initial={false}
            animate={{ y: lifted ? -11 : 0, scale: lifted ? 0.8 : 1 }}
            transition={SPRING}
            className={`absolute inset-y-0 left-0 flex items-center whitespace-nowrap origin-left pointer-events-none font-heading font-semibold text-[15px] transition-colors ${
              focused ? "text-primary" : "text-[#6b726c]"
            }`}
          >
            {label}
          </motion.label>
          <input
            ref={ref}
            id={inputId}
            {...rest}
            type={secure ? (hidden ? "password" : "text") : rest.type}
            value={value}
            placeholder={focused ? placeholder : undefined}
            aria-invalid={wrong}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className="w-full h-full pt-5 bg-transparent outline-none font-heading font-medium text-base text-[#1a2120] placeholder:text-[#a3aaa3]"
          />
        </div>
        {secure && value && (
          <button
            type="button"
            onClick={() => setHidden((v) => !v)}
            aria-label={hidden ? "Show password" : "Hide password"}
            className="ml-2 text-[#7f857f] hover:text-primary transition-colors"
          >
            {hidden ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </button>
        )}
      </div>
    </Shake>
  );
});

// Same rules as the server.
const RULES = [
  { label: "8 characters", test: (p: string) => p.length >= 8 },
  { label: "Capital letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Small letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "Number", test: (p: string) => /\d/.test(p) },
];

/** What the password still needs, ticking off as it is typed. */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="flex flex-wrap gap-2 pt-2.5">
      {RULES.map((r) => {
        const met = r.test(password);
        return (
          <li
            key={r.label}
            className={`h-8 pl-2 pr-3 rounded-full flex items-center gap-1.5 font-heading font-semibold text-xs transition-colors duration-300 ${
              met ? "bg-[#dcf5c4] text-primary" : "bg-[#f1f4ee] text-[#7f857f]"
            }`}
          >
            <motion.span
              initial={false}
              animate={{ scale: met ? 1 : 0.55 }}
              transition={{ type: "spring", stiffness: 420, damping: 14 }}
              className={`w-[18px] h-[18px] rounded-full grid place-items-center ${met ? "bg-primary" : "bg-[#cdd4ca]"}`}
            >
              {met && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
            </motion.span>
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}

/** A house whose windows light up, one per finished part. It hops when all are lit. */
export function HouseLights({ lit }: { lit: boolean[] }) {
  const done = lit.every(Boolean);
  return (
    <motion.svg
      viewBox="0 0 84 92"
      className="w-[88px] h-[96px] shrink-0 overflow-visible"
      role="img"
      aria-label={`${lit.filter(Boolean).length} of ${lit.length} parts done`}
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: done ? [0, -13, 0, -4, 0] : 0 }}
      transition={done ? { duration: 0.7 } : { ...SPRING, delay: 0.2 }}
    >
      <rect x="24" y="8" width="36" height="36" rx="7" fill="#2b6a47" transform="rotate(45 42 26)" />
      <rect x="9" y="30" width="66" height="56" rx="12" fill="#1c4a31" />
      {lit.map((on, i) => (
        <motion.rect
          key={i}
          x={i % 2 ? 46 : 20}
          y={i < 2 ? 40 : 62}
          width="18"
          height="15"
          rx="4"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={false}
          animate={{
            fill: on ? LIME : "#0f2f1e",
            scale: on ? [1, 1.35, 1] : 1,
            filter: on ? "drop-shadow(0 0 6px rgba(163,230,53,0.8))" : "drop-shadow(0 0 0px rgba(163,230,53,0))",
          }}
          transition={{ duration: 0.4 }}
        />
      ))}
    </motion.svg>
  );
}

/** Quiet until the form is complete, then it lights up and its arrow rolls in. */
export function SubmitButton({
  label,
  ready,
  busy = false,
  busyLabel = "Creating your account",
}: {
  label: string;
  ready: boolean;
  busy?: boolean;
  busyLabel?: string;
}) {
  return (
    <motion.button
      type="submit"
      disabled={busy}
      aria-label={busy ? busyLabel : label}
      whileTap={{ scale: 0.97 }}
      className={`relative w-full h-[60px] rounded-full font-heading font-bold text-white transition-all duration-500 ${
        ready
          ? "bg-primary shadow-[0_14px_30px_rgba(31,111,67,0.32)] hover:bg-primary-dark"
          : "bg-[#8fb39f]"
      }`}
    >
      {busy ? (
        <span className="flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: LIME }}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }}
            />
          ))}
        </span>
      ) : (
        <>
          <motion.span
            className="inline-block"
            initial={false}
            animate={{ x: ready ? -14 : 0 }}
            transition={SPRING}
          >
            {label}
          </motion.span>
          <motion.span
            aria-hidden
            initial={false}
            animate={{ x: ready ? 0 : 34, rotate: ready ? 0 : 120, scale: ready ? 1 : 0, opacity: ready ? 1 : 0 }}
            transition={SPRING}
            className="absolute right-2 top-2 w-11 h-11 rounded-full grid place-items-center text-[#12301c]"
            style={{ background: LIME }}
          >
            <ArrowRight className="w-5 h-5" />
          </motion.span>
        </>
      )}
    </motion.button>
  );
}
