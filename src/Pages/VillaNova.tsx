import { useRef, useState } from "react";
import Seo from "../components/Seo";
import Navbar from "../components/Home/Navbar";
import Footer from "../components/Home/Footer";
import HomePicker from "../components/villa/HomePicker";
import BuyingSteps from "../components/villa/BuyingSteps";
import Films from "../components/villa/Films";
import EnquiryForm from "../components/villa/EnquiryForm";
import { useHeadingLines } from "../components/landing/useHeadingLines";
import { VILLA_HOMES } from "../config/villaNova";
import "../components/landing/home.css";
import "../components/villa/villa.css";

const AMENITIES = [
  ["Clean water supply"],
  ["Power supply"],
  ["Parking spaces"],
  ["Green spaces"],
  ["Tennis court"],
  ["Swimming pool", "Five-bedroom waterfront villa only"],
];

const NEARBY = [
  ["Shopping", "Novare Mall, Market Square"],
  ["Schools", "Greensprings, Caleb British International, Corona Secondary"],
  ["Outdoors", "Lufasi Nature Park"],
];

const villa = VILLA_HOMES[2];

export default function VillaNova() {
  const main = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState(0);
  useHeadingLines(main);

  return (
    <div className="home villa">
      <Seo
        title="Villa Nova Bungalows, Abijo"
        description="New bungalows and waterfront villas in Abijo, Lagos. Two bedrooms from ₦77.5M, three from ₦105.5M, five from ₦190.5M. Deposits from ₦5M, all fees included."
        path="/villa-nova"
        image={`https://propertyloop.ng${villa.photo}`}
        keywords="Villa Nova Bungalows, Abijo Lagos, bungalow for sale Lagos, waterfront villa Lagos, off-plan Lagos"
      />
      <Navbar />
      <main ref={main}>
        <section className="vn-hero" aria-labelledby="vn-title">
          <div className="wrap vn-hero-words">
            <h1 id="vn-title">Villa Nova</h1>
            <div>
              <p>
                New bungalows and waterfront villas in Abijo, Lagos. From ₦77.5
                million, with a ₦5 million deposit and all fees included.
              </p>
              <p className="vn-hero-links">
                <a className="vn-cta" href="#homes">
                  See the homes
                </a>
                <a className="go" href="#enquire">
                  Book an inspection
                </a>
              </p>
            </div>
          </div>
          <img src={villa.photo} alt={villa.alt} width={1600} height={608} fetchPriority="high" />
        </section>

        <HomePicker chosen={chosen} onChoose={setChosen} />
        <BuyingSteps />

        <section className="vn-estate wrap" aria-labelledby="vn-estate-title">
          <h2 id="vn-estate-title" className="display" data-lines>
            What the estate comes with
          </h2>
          <ul>
            {AMENITIES.map(([name, detail]) => (
              <li key={name}>
                <b>{name}</b>
                {detail && <span>{detail}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className="vn-now" aria-labelledby="vn-now-title">
          <div className="wrap vn-now-in">
            <div>
              <h2 id="vn-now-title" className="display" data-lines>
                See the site for yourself
              </h2>
              <p className="lede">
                Villa Nova is still being built, so the house pictures on this
                page are design images. These videos were filmed on site.
              </p>
              <h3>Nearby, from the video</h3>
              <dl className="vn-nearby">
                {NEARBY.map(([kind, places]) => (
                  <div key={kind}>
                    <dt>{kind}</dt>
                    <dd>{places}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Films />
          </div>
        </section>

        <section id="enquire" className="vn-enquire wrap" aria-labelledby="vn-enquire-title">
          <div>
            <h2 id="vn-enquire-title" className="display" data-lines>
              Ask about Villa Nova
            </h2>
            <p className="lede">
              Send your details and the PropertyLoop team will contact you about
              prices, payment plans or an inspection. You do not need an account.
            </p>
            <p className="vn-small">
              Title: Certificate of Occupancy. A development by Aceroyal, sold
              through PropertyLoop.
            </p>
          </div>
          <EnquiryForm chosen={chosen} onChoose={setChosen} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
