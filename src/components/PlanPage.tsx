// The page where someone pays for their month: agents at /agent-access, buyers
// and sellers at /membership. `children` is whatever they should do next.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Lock } from "lucide-react";
import Navbar from "./Home/Navbar";
import Footer from "./Home/Footer";
import Seo from "./Seo";
import { Stage } from "./ui/stage";
import { planQuiet as quiet } from "../lib/planStyles";

interface Props {
  path: string;
  title: string;
  body: string;
  seo: { title: string; description: string };
  plan: string;
  included: string[];
  steps: { title: string; body: string }[];
  questions: { q: string; a: string }[];
  error: string;
  above?: ReactNode;
  children: ReactNode;
}

export default function PlanPage({
  path,
  title,
  body,
  seo,
  plan,
  included,
  steps,
  questions,
  error,
  above,
  children,
}: Props) {
  return (
    <div className="min-h-screen bg-white">
      <Seo title={seo.title} description={seo.description} path={path} />
      <Navbar />
      <Stage title={title} body={body} />

      <main className="page pb-20 pt-8 lg:pt-12">
        {above}
        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-x-16">
          <section
            aria-labelledby="plan"
            className="overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_-32px_rgba(11,29,19,0.45)] lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1"
          >
            <div
              className="px-7 pb-7 pt-8 text-white"
              style={{ background: "radial-gradient(120% 140% at 100% 100%, #1f6f43 0%, #0b1d13 62%)" }}
            >
              <h2 id="plan" className="m-0 font-heading text-[15px] font-semibold text-white/80">
                {plan}
              </h2>
              <p className="mt-2 font-heading text-5xl font-extrabold tracking-tight">
                ₦5,000 <span className="text-base font-medium tracking-normal text-white/70">a month</span>
              </p>
              <p className="mt-3 text-sm leading-6 text-white/75">Pay by bank transfer, one month at a time.</p>
            </div>
            <div className="p-7">
              {children}
              {error ? (
                <p role="alert" className="mt-4 text-sm font-semibold text-[#b93636]">
                  {error}
                </p>
              ) : null}
              <ul className="mt-7 grid list-none gap-3 border-t border-[#e6eae2] p-0 pt-6">
                {included.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm leading-5 text-[#273d31]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {line}
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex items-center gap-2 text-xs text-[#5d6560]">
                <Lock className="h-3.5 w-3.5" /> Paystack handles your payment.
              </p>
            </div>
          </section>

          <ol className="m-0 grid list-none gap-7 p-0">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stage font-heading text-[15px] font-bold text-lime">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h2 className="m-0 font-heading text-lg font-bold text-stage">{step.title}</h2>
                  <p className="mt-1 max-w-md text-[15px] leading-6 text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <section aria-labelledby="questions" className="mt-20 max-w-3xl">
          <h2 id="questions" className="font-display m-0 text-3xl tracking-tight text-stage">
            Before you pay
          </h2>
          <div className="mt-6 border-t border-[#d9dfd4]">
            {questions.map(({ q, a }) => (
              <details key={q} className="group border-b border-[#d9dfd4]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-heading text-base font-bold text-stage [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
                </summary>
                <p className="m-0 pb-5 pr-9 text-[15px] leading-7 text-ink-2">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-[15px] text-ink-2">
            Still stuck?{" "}
            <Link to="/contact" className={quiet}>
              Contact us
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
