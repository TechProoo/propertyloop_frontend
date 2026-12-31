import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import listingsService from "../../api/services/listings";
import marketplaceService from "../../api/services/marketplace";
import furniture from "../../assets/categories/furniture.webp";
import garden from "../../assets/categories/garden.webp";
import lighting from "../../assets/categories/lighting.webp";
import materials from "../../assets/categories/materials.webp";
import smarthome from "../../assets/categories/smarthome.webp";
import tools from "../../assets/categories/tools.webp";
import { PRODUCT_MARKETPLACE } from "../../config/features";
import { useStoreCart } from "../../context/StoreCartContext";
import { sizedImage } from "../../lib/imageSize";
import { calmTitle, periodLabel, useLoad } from "./homeData";

const loadShortlets = () =>
  listingsService
    .list({ type: "SHORTLET", limit: 4, sort: "newest" })
    .then((page) => page.items);

export function Shortlets() {
  const { loading, data: stays = [] } = useLoad(loadShortlets);
  const [where, setWhere] = useState("");
  const navigate = useNavigate();
  const lead = stays.find((stay) => stay.coverImage);

  return (
    <section className="stays" aria-labelledby="stays-title">
      <div className="stays-photo">
        {lead && (
          <Link to={`/property/${lead.id}`} tabIndex={-1} aria-hidden="true">
            <img src={sizedImage(lead.coverImage, 1280)} alt="" loading="lazy" />
          </Link>
        )}
      </div>
      <div className="stays-words">
        <h2 id="stays-title" className="display" data-lines>
          Stay for a <em>night</em>, or for the week
        </h2>
        <p className="lede">
          Short stays priced by the night. Message the host directly before you
          book.
        </p>
        <form
          className="line-form"
          onSubmit={(event) => {
            event.preventDefault();
            const q = where.trim();
            navigate(q ? `/shortlet?q=${encodeURIComponent(q)}` : "/shortlet");
          }}
        >
          <input
            aria-label="Area for your stay"
            placeholder="Where are you going?"
            value={where}
            onChange={(event) => setWhere(event.target.value)}
          />
          <button>Find a stay</button>
        </form>
        <ul className="rows" aria-busy={loading}>
          {stays.map((stay) => (
            <li key={stay.id}>
              <Link to={`/property/${stay.id}`}>
                <span>
                  <b>{calmTitle(stay.title)}</b>
                  {stay.location}
                </span>
                <span>
                  {stay.priceLabel}
                  {periodLabel(stay.period)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="go" to="/shortlet">
          All shortlets <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

const CATEGORIES = [
  { label: "Furniture", image: furniture },
  { label: "Lighting & Decor", image: lighting },
  { label: "Building Materials", image: materials },
  { label: "Smart Home", image: smarthome },
  { label: "Tools & Hardware", image: tools },
  { label: "Landscaping", image: garden },
];

const loadProducts = () =>
  marketplaceService
    .listProducts({ limit: 4, sort: "newest" })
    .then((page) => page.items);

const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

export function Market() {
  const { data: products = [] } = useLoad(loadProducts);
  const { addItem } = useStoreCart();
  const [added, setAdded] = useState<string>();
  if (!PRODUCT_MARKETPLACE) return null;

  return (
    <section className="market" aria-labelledby="market-title">
      <div className="wrap">
        <div className="head">
          <h2 id="market-title" className="display" data-lines>
            Then make it <em>yours</em>
          </h2>
          <p className="lede">
            Furniture, lighting and building materials from Nigerian stores,
            paid for through PropertyLoop.
          </p>
        </div>
        <ul className="market-kinds">
          {CATEGORIES.map(({ label, image }) => (
            <li key={label}>
              <Link to={`/marketplace?category=${encodeURIComponent(label)}`}>
                <img src={image} alt="" width={256} height={256} loading="lazy" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        {products.length > 0 && (
          <ul className="market-new" aria-label="New in the marketplace">
            {products.map((product) => (
              <li key={product.id}>
                <Link to={`/store/${product.storeSlug}/product/${product.id}`}>
                  <img
                    src={sizedImage(product.image, 480)}
                    alt=""
                    loading="lazy"
                  />
                  <span>
                    <b>{product.name}</b>
                    {product.storeName}
                    <span>
                      {naira(product.priceNaira)}
                      {product.compareAtNaira &&
                        product.compareAtNaira > product.priceNaira && (
                          <s>{naira(product.compareAtNaira)}</s>
                        )}
                    </span>
                  </span>
                </Link>
                <button
                  className="button"
                  disabled={!product.inStock}
                  onClick={() => {
                    addItem({
                      productId: product.id,
                      storeSlug: product.storeSlug,
                      storeName: product.storeName,
                      name: product.name,
                      priceNaira: product.priceNaira,
                      image: product.image,
                    });
                    setAdded(product.id);
                  }}
                >
                  {!product.inStock
                    ? "Sold out"
                    : added === product.id
                      ? "Added to cart"
                      : "Add to cart"}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="market-links">
          <Link className="go" to="/marketplace">
            Visit the marketplace <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link className="go" to="/onboarding?role=vendor">
            Open your own store <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
