import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { VILLA_HOMES } from "../../config/villaNova";

/** Sends visitors from the home page to the Villa Nova estate page. */
export default function VillaNovaBand() {
  const villa = VILLA_HOMES[2];
  return (
    <section className="estate" aria-labelledby="estate-title">
      <Link to="/villa-nova">
        <div className="estate-words wrap">
          <h2 id="estate-title" className="display" data-lines>
            Villa Nova, <em>Abijo</em>
          </h2>
          <div>
            <p>
              New bungalows and waterfront villas, in PropertyLoop stock now.
              Deposits start at ₦5 million.
            </p>
            <span className="go">
              Explore Villa Nova <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </div>
        </div>
        <img src={villa.photo} alt={villa.alt} width={1600} height={608} loading="lazy" />
        <div className="estate-list">
        <ul className="wrap">
          {VILLA_HOMES.map((home) => (
            <li key={home.id}>
              <span>{home.beds} bedrooms</span> <b>{home.price}</b>
            </li>
          ))}
        </ul>
        </div>
      </Link>
    </section>
  );
}
