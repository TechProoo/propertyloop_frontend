import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import appStoreBadge from "../../assets/appstore.png";
import playStoreBadge from "../../assets/playstore.png";
import preview from "../../assets/app_ss1.jpg";
import { StageLight } from "../ui/stage";
import { APP_STORE_URL, PLAY_STORE_URL } from "../../lib/appLinks";

export default function AppDownload() {
  return (
    <section className="app stage" aria-labelledby="app-title">
      <StageLight />
      <div className="wrap app-in">
        <div className="app-words">
          <h2 id="app-title" className="display" data-lines>
            Take the search <em>with you</em>
          </h2>
          <p className="lede">
            Save homes, book viewings and answer agents from the PropertyLoop app.
          </p>
          <div className="app-badges">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
              <img src={appStoreBadge} alt="Download on the App Store" loading="lazy" />
            </a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
              <img src={playStoreBadge} alt="Get it on Google Play" loading="lazy" />
            </a>
          </div>
          <Link className="go" to="/onboarding">
            Or create an account on the web{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="app-phone">
          <img src={preview} alt="The PropertyLoop app showing homes to explore" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
