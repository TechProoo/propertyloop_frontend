import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const STEPS = [
  {
    title: "Search",
    text: "Homes to buy, rent or book by the night, listed by PropertyLoop and by agents across Nigeria.",
  },
  {
    title: "See it",
    text: "Watch the video tour where there is one, message the agent, then schedule a viewing.",
  },
  {
    title: "Make an offer",
    text: "Send your offer from the listing and agree the terms in the same conversation.",
  },
  {
    title: "Keep the record",
    text: "The home has a logbook, so its sales, rentals and repairs stay on record after you move in.",
  },
];

export default function Steps() {
  return (
    <section className="steps wrap" aria-labelledby="steps-title">
      <div className="head">
        <h2 id="steps-title" className="display" data-lines>
          From first search to your <em>own front door</em>
        </h2>
        <Link className="go" to="/how-it-works">
          How PropertyLoop works <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <ol className="steps-list">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <span aria-hidden="true">{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
