import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { VILLA_HOMES } from "../../config/villaNova";
import SandPrice from "./SandPrice";

export default function HomePicker({
  chosen,
  onChoose,
}: {
  chosen: number;
  onChoose: (index: number) => void;
}) {
  const home = VILLA_HOMES[chosen];
  return (
    <section id="homes" className="vn-homes wrap" aria-labelledby="vn-homes-title">
      <h2 id="vn-homes-title" className="display" data-lines>
        Three homes to choose from
      </h2>
      <div className="vn-choice" role="group" aria-label="Number of bedrooms">
        {VILLA_HOMES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={index === chosen}
            onClick={() => onChoose(index)}
          >
            <b>{item.beds}</b> bedrooms
          </button>
        ))}
      </div>
      <div className="vn-home">
        <div className="vn-home-photo">
          {VILLA_HOMES.map((item, index) => (
            <img
              key={item.id}
              src={item.photo}
              alt={index === chosen ? item.alt : ""}
              aria-hidden={index !== chosen}
              className={index === chosen ? "is-on" : undefined}
              style={{ objectPosition: item.focus }}
              loading="lazy"
            />
          ))}
        </div>
        <div className="vn-price">
          <SandPrice text={home.price} />
          <div className="vn-price-words" aria-live="polite">
            <h3>
              {home.beds}-bedroom {home.name.toLowerCase()}
            </h3>
            <p>{home.note}</p>
            <dl>
              <div>
                <dt>Price</dt>
                <dd>{home.priceLabel}</dd>
              </div>
              <div>
                <dt>Initial deposit</dt>
                <dd>{home.deposit}</dd>
              </div>
              <div>
                <dt>Fees</dt>
                <dd>All included</dd>
              </div>
            </dl>
          </div>
          <div className="vn-price-links">
            <a className="vn-cta" href="#enquire">
              Ask about this home
            </a>
            <Link className="go" to={`/property/${home.id}`}>
              Full listing <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
