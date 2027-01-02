import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import type { OnboardingData, UserRole } from "../../Pages/Onboarding";
import partialSignupsService from "../../api/services/partialSignups";
import { passwordOk } from "../../lib/signupRules";
import { HouseLights, LiveField, PasswordRules, Shake, SubmitButton } from "./live";
import { RoleTabs } from "./NewYear";
import { ArrowLeft, Check, Lock, Mail, Phone, User } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  onBack: () => void;
  onContinue: () => void;
  /** New Year page: the role is picked on the form, under its own header. */
  onPickRole?: (role: UserRole) => void;
  fromWaitlist?: boolean;
  error?: string;
  isLoading?: boolean;
}

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roleLabels = {
  buyer: "Buyer / Renter",
  agent: "Real Estate Agent",
  vendor: "Marketplace Vendor",
};

/** Short enough to sit in the title, or null. */
const firstName = (name: string) => {
  const first = name.trim().split(/\s+/)[0];
  return first && first.length <= 11 ? first : null;
};

const Signup = ({ data, updateData, onBack, onContinue, onPickRole, fromWaitlist = false, error, isLoading = false }: Props) => {
  // Vendors go on to a second step; for everyone else this creates the account.
  const isVendor = data.role === "vendor";
  const [agreed, setAgreed] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  // How many times the button was pressed with something missing. Each press
  // shakes whatever is still missing.
  const [tries, setTries] = useState(0);
  const [greeting, setGreeting] = useState(() => firstName(data.fullName));

  const parts = {
    name: !!data.fullName.trim(),
    email: EMAIL_RULE.test(data.email.trim()),
    password: passwordOk(data.password),
    terms: agreed,
  };
  const phoneOk = !isVendor || /^(\+?234|0)[789]\d{9}$/.test(data.phone.replace(/\s/g, ""));
  const ready = Object.values(parts).every(Boolean) && phoneOk;
  const nudge = (ok: boolean) => (ok ? 0 : tries);

  const missing = !parts.name
    ? "Please enter your full name."
    : !parts.email
      ? "Please enter a valid email address."
      : !phoneOk
        ? "Please enter a valid Nigerian phone number."
        : !parts.password
          ? "Your password still needs a few things."
          : !parts.terms
            ? "Please agree to the Terms of Service to continue."
            : null;
  const problem = (tries > 0 ? missing : null) ?? error;

  // ─── Abandoned-signup capture ─────────────────────────────────────────────
  //
  // The account isn't created until the button is pressed, so anyone who leaves
  // this step takes their email with them. Send it as soon as it's usable
  // instead, on field blur — an unload handler is the obvious trigger but the
  // wrong one: browsers routinely kill in-flight requests while tearing the
  // page down, and mobile Safari often fires nothing at all when a tab is
  // closed from the switcher.
  //
  // Never the password: capture() sends an explicit field list, and the
  // backend DTO rejects anything outside it.
  const lastCaptured = useRef("");

  const captureProgress = () => {
    // A waitlist arrival is already on file, and the field is read-only.
    if (fromWaitlist) return;
    const email = data.email.trim().toLowerCase();
    if (!EMAIL_RULE.test(email)) return;
    const payload = {
      email,
      name: data.fullName.trim() || undefined,
      phone: (isVendor && data.phone.trim()) || undefined,
      role: data.role
        ? (data.role.toUpperCase() as "BUYER" | "AGENT" | "VENDOR")
        : undefined,
      step: "signup" as const,
    };
    // Blur fires on every tab-out; only send when something actually changed.
    const signature = JSON.stringify(payload);
    if (signature === lastCaptured.current) return;
    lastCaptured.current = signature;
    partialSignupsService.capture(payload);
  };

  // Backstop for an edit made after the last blur — switching tabs or
  // minimising still leaves the page alive long enough for this to complete.
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "hidden") captureProgress();
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => document.removeEventListener("visibilitychange", onHidden);
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (ready) onContinue();
    else setTries((n) => n + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-[460px] mx-auto pt-4 lg:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 170, damping: 22 }}
          className="rounded-[32px] bg-white shadow-[0_24px_70px_rgba(11,29,19,0.14)] overflow-hidden"
        >
          {onPickRole ? (
            <div className="px-5 sm:px-8 pt-6">
              <h2 className="mb-5 font-display text-[1.75rem] leading-[1.15] text-ink">
                {greeting ? `Happy New Year, ${greeting}` : "Create your account"}
              </h2>
              <RoleTabs role={data.role} onPick={onPickRole} />
            </div>
          ) : (
          /* Dark top: greeting and the house that lights up */
          <div className="bg-stage rounded-b-[28px] px-6 sm:px-8 pt-6 pb-7">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 h-9 pl-3 pr-4 rounded-full bg-white/10 text-white text-[13px] font-heading font-semibold hover:bg-white/15 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {roleLabels[data.role!]}
              <span className="text-lime">Change</span>
            </button>
            <div className="flex items-center justify-between gap-4 mt-5 min-h-[96px]">
              <div className="min-w-0">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h1
                    key={greeting ?? "start"}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="font-display text-[2rem] sm:text-[2.3rem] leading-[1.12] text-white"
                  >
                    {greeting ? "Welcome, " : "Let’s get you "}
                    <em className="text-lime">{greeting ?? "started"}</em>
                  </motion.h1>
                </AnimatePresence>
              </div>
              <HouseLights lit={Object.values(parts)} />
            </div>
          </div>
          )}

          <motion.form
            noValidate
            onSubmit={submit}
            initial="hide"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.18 } } }}
            className="px-5 sm:px-8 pt-6 pb-8 flex flex-col gap-3"
          >
            <motion.p variants={RISE} className="font-heading text-sm text-ink-2 leading-relaxed mb-1">
              {fromWaitlist
                ? "Welcome from the waitlist. Your details are filled in, so just set a password. An account costs ₦5,000 per month, paid after verifying your email."
                : data.role !== "agent"
                  ? "An account costs ₦5,000 per month. You pay by bank transfer after verifying your email."
                : onPickRole
                  ? "New Year promo: agent access is ₦5,000 a month instead of ₦50,000. You pay after verifying your email."
                  : "Agent access costs ₦5,000 per month. Subscribe after verifying your email."}
            </motion.p>
            <motion.div variants={RISE}>
              <LiveField
                label="Full name"
                icon={User}
                value={data.fullName}
                valid={parts.name}
                nudge={nudge(parts.name)}
                placeholder="Ada Obi"
                autoComplete="name"
                onChange={(e) => updateData({ fullName: e.target.value })}
                onBlur={() => {
                  setGreeting(firstName(data.fullName));
                  captureProgress();
                }}
              />
            </motion.div>
            <motion.div variants={RISE}>
              <LiveField
                label="Email"
                icon={Mail}
                type="email"
                value={data.email}
                valid={parts.email}
                nudge={nudge(parts.email)}
                placeholder="you@example.com"
                autoComplete="email"
                readOnly={fromWaitlist}
                onChange={(e) => updateData({ email: e.target.value })}
                onBlur={captureProgress}
              />
            </motion.div>
            {isVendor && (
              <motion.div variants={RISE}>
                <LiveField
                  label="Phone number"
                  icon={Phone}
                  type="tel"
                  value={data.phone}
                  valid={phoneOk}
                  nudge={nudge(phoneOk)}
                  placeholder="+234 800 000 0000"
                  autoComplete="tel"
                  onChange={(e) => updateData({ phone: e.target.value })}
                  onBlur={captureProgress}
                />
              </motion.div>
            )}
            <motion.div variants={RISE}>
              <LiveField
                label="Password"
                icon={Lock}
                secure
                value={data.password}
                valid={parts.password}
                nudge={nudge(parts.password)}
                autoComplete="new-password"
                onChange={(e) => updateData({ password: e.target.value })}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
              />
              <Fold open={!parts.password && (passwordFocused || !!data.password)}>
                <PasswordRules password={data.password} />
              </Fold>
            </motion.div>

            <motion.div variants={RISE}>
              <Shake nudge={nudge(parts.terms)}>
                <label
                  className={`flex gap-3 rounded-[22px] p-3.5 cursor-pointer transition-colors duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                    agreed ? "bg-[#dcf5c4]" : "bg-tile hover:bg-[#eaf0e6]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="sr-only"
                  />
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ scale: agreed ? [1, 1.25, 1] : 1 }}
                    className={`w-7 h-7 shrink-0 rounded-full grid place-items-center transition-colors ${agreed ? "bg-primary" : "bg-white"}`}
                  >
                    <motion.span initial={false} animate={{ scale: agreed ? 1 : 0 }}>
                      <Check className="w-4 h-4 text-white" strokeWidth={3.5} />
                    </motion.span>
                  </motion.span>
                  <span className="font-heading text-[13px] leading-[1.45] text-ink-2">
                    I agree to the{" "}
                    <a href="/legal/terms" target="_blank" rel="noopener" className="text-primary font-semibold hover:underline">
                      Terms of Service
                    </a>
                    , including the zero-tolerance policy for abusive or objectionable content, and the{" "}
                    <a href="/legal/privacy" target="_blank" rel="noopener" className="text-primary font-semibold hover:underline">
                      Privacy Policy
                    </a>
                    .
                  </span>
                </label>
              </Shake>
            </motion.div>

            <div role="alert">
              <Fold open={!!problem}>
                <p className="rounded-2xl bg-[#fdecec] text-[#8f2626] font-heading font-medium text-[13px] px-4 py-3">
                  {problem}
                </p>
              </Fold>
            </div>

            <motion.div variants={RISE} className="mt-2">
              <SubmitButton
                label={isVendor ? "Continue" : "Create account"}
                ready={ready}
                busy={isLoading}
              />
            </motion.div>
            <p className="text-center font-heading text-sm text-ink-2 mt-3">
              Already have an account?{" "}
              <a href="/login" className="text-primary font-semibold hover:underline">
                Sign in
              </a>
            </p>
          </motion.form>
        </motion.div>
      </div>
    </MotionConfig>
  );
};

const RISE = {
  hide: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 210, damping: 22 } },
} as const;

/** Opens and closes smoothly instead of jumping the page. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Signup;
