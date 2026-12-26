import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { VILLA_HOMES } from "../../config/villaNova";
import "./invite.css";

/** How long someone browses before the invitation. */
const WAIT = 15_000;
/** Once closed, it stays away from that browser for this long. */
const REST = 7 * 24 * 60 * 60 * 1000;
const SEEN_KEY = "pl-villa-nova-invite";

const PAGE = "/villa-nova";
/** Browsing pages only: never sign-up, payment, messages or a dashboard. */
const WELCOME =
  /^\/($|(buy|rent|shortlet|new-developments|featured|video-tours|find-agent|feed|about|how-it-works|blog)(\/|$)|(property|featured-property)\/)/;

function rested(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(SEEN_KEY) ?? 0) > REST;
  } catch {
    return true;
  }
}

function remember() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {
    /* Private window: it may show again on the next visit. */
  }
}

/** Someone is mid-task: typing, watching a video, in a menu, or in another tab. */
function busy(): boolean {
  const active = document.activeElement;
  return (
    document.hidden ||
    Boolean(document.querySelector("dialog[open], [role=dialog]")) ||
    Boolean(active?.matches("input, textarea, select, [contenteditable=true]")) ||
    Array.from(document.querySelectorAll("video")).some(
      (video) => !video.paused && !video.muted,
    )
  );
}

export default function VillaNovaInvite() {
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [due, setDue] = useState(false);
  const [open, setOpen] = useState(false);

  // One clock for the visit, so moving between pages does not restart it.
  useEffect(() => {
    if (!rested()) return;
    const timer = window.setTimeout(() => setDue(true), WAIT);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Anyone who has found the page by themselves needs no invitation.
    if (pathname === PAGE) remember();
  }, [pathname]);

  useEffect(() => {
    if (!due || open || !WELCOME.test(pathname)) return;
    const tryOpen = () => {
      if (!rested()) setDue(false);
      else if (!busy()) setOpen(true);
    };
    tryOpen();
    const timer = window.setInterval(tryOpen, 1000);
    return () => window.clearInterval(timer);
  }, [due, open, pathname]);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  if (!open) return null;

  const villa = VILLA_HOMES[2];
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="invite"
      aria-labelledby="invite-title"
      onClose={() => {
        remember();
        setDue(false);
        setOpen(false);
      }}
      // The dialog has no padding, so a click on it is a click outside the card.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="invite-card">
        <div className="invite-scene">
          <h2 id="invite-title">Villa Nova</h2>
          <img src={villa.photo} alt={villa.alt} width={1600} height={608} />
          <div className="invite-doors" aria-hidden="true">
            <i />
            <i />
          </div>
        </div>
        <div className="invite-words">
          <p>
            <b>Come and see our new homes in Abijo, Lagos.</b> Bungalows and
            waterfront villas from {VILLA_HOMES[0].price}, with a ₦5M deposit.
          </p>
          <div>
            <Link to={PAGE} onClick={close}>
              See Villa Nova
            </Link>
            <button type="button" onClick={close}>
              Not now
            </button>
          </div>
        </div>
        <button className="invite-close" type="button" aria-label="Close" onClick={close}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
