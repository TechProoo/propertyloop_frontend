import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import leadsService from "../../api/services/leads";
import { VILLA_HOMES } from "../../config/villaNova";

function problem(error: unknown): string {
  const message = isAxiosError(error) ? error.response?.data?.message : undefined;
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 400 && message)
    return Array.isArray(message) ? message.join(". ") : String(message);
  if (status === 429) return "Too many tries. Wait a minute, then send it again.";
  return "Your enquiry was not sent. Check your connection and try again.";
}

export default function EnquiryForm({
  chosen,
  onChoose,
}: {
  chosen: number;
  onChoose: (index: number) => void;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const home = VILLA_HOMES[chosen];

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const inspect = form.get("inspect") === "on";
    setState("sending");
    setError("");
    try {
      await leadsService.create({
        listingId: home.id,
        name: read("name"),
        phone: read("phone"),
        email: read("email") || undefined,
        message: [
          `Villa Nova page: ${home.beds}-bedroom ${home.name.toLowerCase()}, ${home.priceLabel}.`,
          inspect ? "Would like to inspect the site." : "",
          read("message"),
        ]
          .filter(Boolean)
          .join("\n"),
        source: "LISTING_PAGE",
      });
      setState("sent");
    } catch (caught) {
      setError(problem(caught));
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div className="vn-form" role="status">
        <h3>Enquiry sent</h3>
        <p>
          The PropertyLoop team has your details and will contact you about the{" "}
          {home.beds}-bedroom {home.name.toLowerCase()}.
        </p>
        <button className="go" type="button" onClick={() => setState("idle")}>
          Ask about another home
        </button>
      </div>
    );

  return (
    <form className="vn-form" onSubmit={send}>
      <fieldset>
        <legend>Which home?</legend>
        <div className="vn-pick">
          {VILLA_HOMES.map((item, index) => (
            <label key={item.id}>
              <input
                type="radio"
                name="home"
                checked={index === chosen}
                onChange={() => onChoose(index)}
              />
              <span>
                {item.beds}-bed <small>{item.price}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={120} pattern=".*\S.*" />
      </label>
      <label>
        Phone number
        <input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={40} />
      </label>
      <label>
        Email (optional)
        <input name="email" type="email" autoComplete="email" />
      </label>
      <label>
        Your question (optional)
        <textarea name="message" rows={3} maxLength={1500} />
      </label>
      <label className="vn-check">
        <input name="inspect" type="checkbox" /> I would like to inspect the site
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="vn-cta" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
