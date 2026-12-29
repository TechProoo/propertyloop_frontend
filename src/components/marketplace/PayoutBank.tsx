import { useEffect, useState, type FormEvent } from "react";
import { Check, Hash, Landmark, Loader2, User } from "lucide-react";
import paymentsService from "../../api/services/payments";
import type { Bank, VendorBankAccount } from "../../api/types";
import { Note } from "../form/kit";
import { LiveField, SubmitButton } from "../Onboarding/live";

const messageFrom = (err: unknown, fallback: string) => {
  const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  return (Array.isArray(msg) ? msg[0] : msg) ?? fallback;
};

/** Where a seller tells us which bank account to pay. Saved on the server. */
export default function PayoutBank({ onSaved }: { onSaved?: () => void }) {
  const [account, setAccount] = useState<VendorBankAccount | null>(null);
  const [state, setState] = useState<"loading" | "failed" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let live = true;
    paymentsService
      .getBankAccount()
      .then((found) => {
        if (!live) return;
        setAccount(found);
        setEditing(!found);
        setState("ready");
      })
      .catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [attempt]);

  return (
    <section className="rounded-[28px] bg-white p-5 sm:p-7" aria-labelledby="payout-title">
      <h2 id="payout-title" className="font-heading font-bold text-[19px] text-[#1a2120]">
        Your payout bank
      </h2>
      <p className="mt-1 text-[14.5px] text-[#5d655e]">The account we send your sales money to.</p>

      <div className="mt-5">
        {state === "loading" && (
          <p className="flex items-center gap-2 text-[14.5px] text-[#5d655e]">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading your bank details
          </p>
        )}

        {state === "failed" && (
          <div role="alert">
            <p className="text-[14.5px] text-[#1a2120]">We could not load your bank details. Check your connection.</p>
            <button
              type="button"
              onClick={() => {
                setState("loading");
                setAttempt((n) => n + 1);
              }}
              className="mt-3 h-11 px-6 rounded-full bg-[#f1f4ee] font-heading font-semibold text-[14.5px] text-primary hover:bg-[#e4ecdf] transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {state === "ready" && account && !editing && (
          <>
            <div className="flex flex-wrap items-center gap-4 rounded-[22px] bg-[#f1f4ee] p-4">
              <span className="w-11 h-11 shrink-0 rounded-full bg-primary text-white grid place-items-center">
                <Check className="w-5 h-5" strokeWidth={3} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading font-bold text-[16px] text-[#1a2120] break-words">{account.accountName}</p>
                <p className="text-[14.5px] text-[#5d655e]">
                  {account.bankName}, account ending {account.accountNumber.slice(-4)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="h-11 px-5 rounded-full bg-white font-heading font-semibold text-[14.5px] text-primary hover:bg-[#e4ecdf] transition-colors"
              >
                Change
              </button>
            </div>
            <p className="mt-3 text-[13.5px] text-[#5d655e]">
              {account.paystackSubaccountCode
                ? "When a buyer pays, Paystack sends your share to this account."
                : "When a buyer pays, the PropertyLoop team sends your share to this account."}
            </p>
          </>
        )}

        {state === "ready" && editing && (
          <BankForm
            onCancel={account ? () => setEditing(false) : undefined}
            onDone={(saved) => {
              setAccount(saved);
              setEditing(false);
              onSaved?.();
            }}
          />
        )}
      </div>
    </section>
  );
}

function BankForm({ onDone, onCancel }: { onDone: (a: VendorBankAccount) => void; onCancel?: () => void }) {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [banksFailed, setBanksFailed] = useState(false);
  const [bankCode, setBankCode] = useState("");
  const [number, setNumber] = useState("");
  /** The bank's answer, kept with the details it was for so a late one is ignored. */
  const [check, setCheck] = useState<{ key: string; name?: string; error?: string } | null>(null);
  const [manual, setManual] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [tries, setTries] = useState(0);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");

  const complete = number.length === 10 && !!bankCode;
  const key = `${bankCode}:${number}`;
  const answer = check?.key === key ? check : null;
  const name = answer?.name ?? (manual && answer?.error ? typedName.trim() : "");
  const ready = complete && name.length > 2;

  const loadBanks = () => {
    paymentsService
      .listBanks()
      .then((list) => setBanks([...list].sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => setBanksFailed(true));
  };
  useEffect(loadBanks, []);

  // Ask the bank whose account this is, once both details are in.
  useEffect(() => {
    if (!complete) return;
    let live = true;
    const timer = window.setTimeout(() => {
      paymentsService
        .resolveAccount(number, bankCode)
        .then((r) => live && setCheck({ key, name: r.accountName }))
        .catch(
          (err) =>
            live && setCheck({ key, error: messageFrom(err, "We could not check this account. Look over the number and bank.") }),
        );
    }, 400);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [complete, key, number, bankCode]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!ready) {
      setTries((n) => n + 1);
      return;
    }
    setFailed("");
    setSaving(true);
    try {
      onDone(
        await paymentsService.saveBankAccount({
          accountName: name,
          accountNumber: number,
          bankCode,
          bankName: banks.find((b) => b.code === bankCode)?.name ?? "",
        }),
      );
    } catch (err) {
      setFailed(messageFrom(err, "That did not save. Check your connection and try again."));
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={save} className="space-y-3 max-w-lg">
      <div>
        <label
          className={`flex items-center h-[66px] rounded-[22px] pl-3 pr-4 bg-[#f1f4ee] ring-[1.5px] ring-inset focus-within:ring-primary focus-within:bg-white transition-colors ${
            tries && !bankCode ? "ring-red-400" : "ring-transparent"
          }`}
        >
          <span
            aria-hidden
            className={`w-10 h-10 shrink-0 rounded-full grid place-items-center ${bankCode ? "bg-primary text-white" : "bg-white text-primary"}`}
          >
            {bankCode ? <Check className="w-5 h-5" strokeWidth={3} /> : <Landmark className="w-[18px] h-[18px]" />}
          </span>
          <span className="sr-only">Bank</span>
          <select
            value={bankCode}
            disabled={!banks.length}
            onChange={(e) => setBankCode(e.target.value)}
            className="ml-3 flex-1 min-w-0 h-full bg-transparent outline-none font-heading font-medium text-base text-[#1a2120]"
          >
            <option value="">{banks.length || banksFailed ? "Choose your bank" : "Loading banks"}</option>
            {banks.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <Note bad>{tries && !bankCode && !banksFailed ? "Choose your bank" : undefined}</Note>
        {banksFailed && (
          <p role="alert" className="pt-1.5 pl-4 text-[13px] text-red-600">
            The list of banks did not load.{" "}
            <button type="button" onClick={() => {
                setBanksFailed(false);
                loadBanks();
              }} className="font-semibold underline">
              Try again
            </button>
          </p>
        )}
      </div>

      <div>
        <LiveField
          label="Account number"
          icon={Hash}
          inputMode="numeric"
          autoComplete="off"
          value={number}
          valid={number.length === 10}
          nudge={number.length === 10 ? 0 : tries}
          placeholder="10 digits"
          onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
        />
        <Note bad>{tries && number.length !== 10 ? "Enter the 10-digit account number" : undefined}</Note>
      </div>

      <div aria-live="polite">
        {complete && !answer && (
          <p className="flex items-center gap-2 pl-4 text-[14px] text-[#5d655e]">
            <Loader2 className="w-4 h-4 animate-spin" /> Checking the account name
          </p>
        )}
        {answer?.name && (
          <p className="rounded-[22px] bg-[#e3efe7] px-4 py-3.5 text-[14.5px] text-[#134a2d]">
            This account belongs to <b className="font-heading">{answer.name}</b>. Is that you?
          </p>
        )}
        {answer?.error && !manual && (
          <p className="pl-4 text-[14px] text-red-600">
            {answer.error}{" "}
            <button type="button" onClick={() => setManual(true)} className="font-semibold underline">
              Type the name myself
            </button>
          </p>
        )}
      </div>

      {manual && answer?.error && (
        <div>
          <LiveField
            label="Account name"
            icon={User}
            maxLength={100}
            value={typedName}
            valid={typedName.trim().length > 2}
            nudge={typedName.trim().length > 2 ? 0 : tries}
            placeholder="Exactly as your bank has it"
            onChange={(e) => setTypedName(e.target.value)}
          />
          <Note>We could not confirm this account, so check every digit before you save.</Note>
        </div>
      )}

      <div className="pt-2">
        <SubmitButton label="Save bank details" busyLabel="Saving your bank details" ready={ready} busy={saving} />
        <Note bad>{failed || undefined}</Note>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="mt-2 w-full h-11 rounded-full font-heading font-semibold text-[14.5px] text-[#5d655e] hover:text-primary transition-colors"
          >
            Keep my current bank
          </button>
        )}
      </div>
    </form>
  );
}
