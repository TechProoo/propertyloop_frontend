import { useState } from "react";
import { Play } from "lucide-react";
import { VILLA_FILMS } from "../../config/villaNova";

export default function Films() {
  const [playing, setPlaying] = useState<string>();
  return (
    <div className="vn-films">
      {VILLA_FILMS.map((film) => (
        <figure key={film.src}>
          {playing === film.src ? (
            <video src={film.src} poster={film.still} controls autoPlay playsInline />
          ) : (
            <button type="button" onClick={() => setPlaying(film.src)}>
              <img src={film.still} alt="" loading="lazy" />
              <span>
                <Play size={18} fill="currentColor" aria-hidden="true" />
                Play video
              </span>
            </button>
          )}
          <figcaption>
            {film.title} <span>{film.length}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
