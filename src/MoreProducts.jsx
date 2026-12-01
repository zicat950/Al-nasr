import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check, ArrowRight } from "lucide-react";
import { useCart } from "./CartContext";
import { initMoreProducts, flyToCart } from "./MoreProducts.js";
import "./MoreProducts.css";

/* =====================================================================
   AL-NASR · MORE PRODUCTS PAGE   (src/MoreProducts.jsx)
   IMAGES -> src/assets/more/   (file names must match EXACTLY, including
   upper/lower case, because the online build is case-sensitive)
   ===================================================================== */
import imgHazelNut   from "./assets/more/hazelnut.png";
import imgBrazilNut  from "./assets/more/brazil-nut.png";
import imgChiaSeed   from "./assets/more/chia-seed.png";
import imgKaskas     from "./assets/more/kaskas.png";
import imgCardamon   from "./assets/more/cardamon.png";
import imgStar       from "./assets/more/star.png";
import imgBayLeaf    from "./assets/more/bay-leaf.png";
import imgCassiaSplot from "./assets/more/cassia-splot.png";
import imgClove      from "./assets/more/clove.png";
import imgCassiaChurul from "./assets/more/cassia-churul.png";

const CART_ROUTE = "/cart";

/* ---------- THE 10 PRODUCTS (exact names, prices in ₹, weight) ---------- */
const MORE_PRODUCTS = [
  { id: "hazel-nut",      no: "01", name: "Hazel Nut",     price: 380, weight: "100g", img: imgHazelNut },
  { id: "brazil-nut",     no: "02", name: "Brazil Nut",    price: 500, weight: "100g", img: imgBrazilNut },
  { id: "chia-seed",      no: "03", name: "Chia Seed",     price: 85,  weight: "100g", img: imgChiaSeed },
  { id: "kaskas",         no: "04", name: "Kaskas",        price: 60,  weight: "100g", img: imgKaskas },
  { id: "cardamon",       no: "05", name: "Cardamon",      price: 520, weight: "100g", img: imgCardamon },
  { id: "star",           no: "06", name: "Star",          price: 85,  weight: "100g", img: imgStar },
  { id: "bay-leaf",       no: "07", name: "Bay Leaf",      price: 25,  weight: "100g", img: imgBayLeaf },
  { id: "cassia-splot",   no: "08", name: "Cassia Splot",  price: 48,  weight: "100g", img: imgCassiaSplot },
  { id: "clove",          no: "09", name: "Clove",         price: 130, weight: "100g", img: imgClove },
  { id: "cassia-churul",  no: "10", name: "Cassia Churul", price: 68,  weight: "100g", img: imgCassiaChurul },
];

const byId = (id) => MORE_PRODUCTS.find((p) => p.id === id);
const fmt = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const MARQUEE = MORE_PRODUCTS.map((p) => p.name);

const BRAND_POINTS = [
  { n: "01", title: "Carefully Selected", text: "Every nut, seed and spice is chosen with a keen eye for quality." },
  { n: "02", title: "Freshness First",    text: "Packed to keep its natural aroma and flavour intact." },
  { n: "03", title: "Made Special",       text: "Ingredients that bring something exceptional to every experience." },
];

/* image with graceful fallback */
function Photo({ src, alt, className = "", ...rest }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={`mp-ph mp-photo ${className}`} role="img" aria-label={alt} {...rest}>
        <span aria-hidden="true">{String(alt || "").charAt(0)}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`mp-photo ${className}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}

/* split into words / characters for typographic animation */
const Words = ({ text }) =>
  text.split(" ").map((w, i) => (
    <span className="mp-word" key={i}>
      <span className="mp-word-in">{w}&nbsp;</span>
    </span>
  ));
const Chars = ({ text }) =>
  text.split(" ").map((w, i) => (
    <span className="mp-cword" key={i}>
      {w.split("").map((c, j) => (
        <span className="mp-char" key={j}>{c}</span>
      ))}
      &nbsp;
    </span>
  ));

/* HashRouter-safe scroll: never put "#something" in the address bar,
   because HashRouter would treat it as a page route. */
function scrollToCollection(e) {
  if (e && e.preventDefault) e.preventDefault();
  const el = document.getElementById("mp-collection");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function MoreProducts() {
  const root = useRef(null);
  const addedTimer = useRef(null);
  const toastTimer = useRef(null);
  const { add } = useCart(); // the SAME cart the rest of the site uses

  const [justAdded, setJustAdded] = useState(null);
  const [toast, setToast] = useState(null);

  /* page open + smooth scrolling + all animations (see MoreProducts.js) */
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) html.style.scrollBehavior = "smooth";

    let cleanup = () => {};
    try {
      const c = initMoreProducts(root.current);
      if (typeof c === "function") cleanup = c;
    } catch (err) {
      // an animation problem must never hide the whole page
      console.error("[MoreProducts] animation setup failed:", err);
    }

    return () => {
      try { cleanup(); } catch (err) { console.error("[MoreProducts] cleanup failed:", err); }
      html.style.scrollBehavior = prevBehavior;
      clearTimeout(addedTimer.current);
      clearTimeout(toastTimer.current);
    };
  }, []);

  const addToCart = useCallback(
    (p, e) => {
      add(
        {
          id: `${p.id}-${p.weight}`, // same product + same weight => qty + 1
          name: p.name,
          category: "More Products",
          slug: p.id,
          weight: p.weight,
          price: p.price,
          image: p.img,
        },
        1
      );

      // photo flies into the navbar bag
      try {
        const box = e && e.currentTarget ? e.currentTarget.closest(".mp-card")?.querySelector(".mp-card-img") : null;
        flyToCart(box, p.img);
      } catch (err) {
        console.error("[MoreProducts] flyToCart failed:", err);
      }

      setJustAdded(p.id);
      clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setJustAdded(null), 1700);

      setToast(`${p.name} · ${p.weight} added to your cart`);
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), 2600);
    },
    [add]
  );

  const hero = {
    main: byId("cardamon"),
    floats: [
      { p: byId("hazel-nut"),  left: "0%",  top: "8%",  size: "clamp(96px,13vw,190px)" },
      { p: byId("brazil-nut"), left: "76%", top: "30%", size: "clamp(92px,12vw,176px)" },
      { p: byId("clove"),      left: "6%",  top: "68%", size: "clamp(84px,10.5vw,156px)" },
    ],
  };

  return (
    <main className="mp-page" ref={root}>
      {/* =================== 01 · CINEMATIC HERO =================== */}
      <section className="mp-hero" aria-label="More to Explore">
        <div className="mp-hero-pattern" aria-hidden="true" />
        <div className="mp-hero-glow" aria-hidden="true">
          <i className="g1" />
          <i className="g2" />
        </div>

        <div className="mp-hero-copy">
          <p className="mp-hero-kicker">AL NASR · The Premium Selection</p>
          <h1 className="mp-hero-title" aria-label="More to Explore">
            <Chars text="MORE TO" />
            <br />
            <Chars text="EXPLORE" />
          </h1>
          <p className="mp-hero-sub">Discover Nature&rsquo;s Finest Selection.</p>
          <p className="mp-hero-desc">
            Explore our exclusive collection of premium nuts, seeds, and authentic spices, carefully
            selected for quality and freshness.
          </p>
          <a href="#mp-collection" onClick={scrollToCollection} className="mp-btn mp-btn-light mp-hero-cta">
            Explore the Collection <ArrowRight size={16} />
          </a>
        </div>

        <div className="mp-hero-stage" aria-hidden="true">
          <span className="mp-ring" />
          <div className="mp-arch">
            <Photo src={hero.main.img} alt={hero.main.name} loading="eager" />
          </div>
          {hero.floats.map(({ p, left, top, size }) => (
            <div className="mp-float" key={p.id} style={{ left, top, "--s": size }}>
              <div className="mp-float-in">
                <Photo src={p.img} alt={p.name} loading="eager" />
              </div>
            </div>
          ))}
        </div>

        <a href="#mp-collection" onClick={scrollToCollection} className="mp-scroll-cue" aria-label="Scroll to the collection">
          <span>Scroll</span>
          <i />
        </a>
      </section>

      {/* =================== INGREDIENT STRIP =================== */}
      <div className="mp-marquee" aria-hidden="true">
        <div className="mp-marquee-track">
          {[0, 1].map((k) => (
            <div className="mp-marquee-set" key={k}>
              {MARQUEE.map((m) => (
                <span key={`${k}-${m}`}>
                  {m} <b>✦</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* =================== 02 · THE EXTRAORDINARY COLLECTION =================== */}
      <section className="mp-section mp-collection" id="mp-collection">
        <header className="mp-head">
          <p className="mp-eyebrow mp-reveal">Premium Collection</p>
          <h2 className="mp-h2 mp-split">
            <Words text="THE EXTRAORDINARY COLLECTION" />
          </h2>
          <p className="mp-lead mp-reveal">Premium Ingredients. Exceptional Quality.</p>
          <span className="mp-rule" aria-hidden="true" />
        </header>

        <div className="mp-grid">
          {MORE_PRODUCTS.map((p) => (
            <article className="mp-card" key={p.id}>
              <div className="mp-tilt">
                <div className="mp-card-top">
                  <span className="mp-no">{p.no}</span>
                  <span className="mp-chip">{p.weight}</span>
                </div>
                <div className="mp-card-img">
                  <Photo src={p.img} alt={p.name} />
                </div>
                <div className="mp-card-body">
                  <h3>{p.name}</h3>
                  <p className="mp-price">
                    <strong>{fmt(p.price)}</strong>
                    <span>/ {p.weight}</span>
                  </p>
                  <button
                    type="button"
                    className={`mp-btn mp-add ${justAdded === p.id ? "is-added" : ""}`}
                    onClick={(e) => addToCart(p, e)}
                    aria-label={`Add ${p.name} ${p.weight} to cart`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {justAdded === p.id ? (
                        <motion.span
                          key="done"
                          className="mp-add-in"
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <Check size={15} /> Added
                        </motion.span>
                      ) : (
                        <motion.span
                          key="add"
                          className="mp-add-in"
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <ShoppingBag size={15} /> Add to Cart
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =================== 03 · PREMIUM PRODUCT SHOWCASE =================== */}
      <section className="mp-showcase">
        <span className="mp-ghost" aria-hidden="true">NATURE&rsquo;S FINEST</span>

        <div className="mp-sc-media">
          <div className="mp-sc-a">
            <Photo src={byId("cardamon").img} alt={byId("cardamon").name} />
          </div>
          <div className="mp-sc-b mp-par" data-speed="10">
            <Photo src={byId("clove").img} alt={byId("clove").name} />
          </div>
        </div>

        <div className="mp-sc-copy">
          <p className="mp-eyebrow">The Details</p>
          <h2 className="mp-h2">QUALITY IN EVERY DETAIL</h2>
          <p className="mp-lead">
            From carefully selected nuts to aromatic spices, discover ingredients that bring
            exceptional flavour and quality to every moment.
          </p>
          <a href="#mp-collection" onClick={scrollToCollection} className="mp-btn mp-btn-solid">
            Shop the Collection <ArrowRight size={16} />
          </a>
        </div>

        <div className="mp-sc-c mp-par" data-speed="6">
          <Photo src={byId("hazel-nut").img} alt={byId("hazel-nut").name} />
        </div>
      </section>

      {/* =================== 04 · BRAND EXPERIENCE =================== */}
      <section className="mp-brand">
        <svg className="mp-brand-star" viewBox="0 0 200 200" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="40" y="40" width="120" height="120" />
            <rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)" />
            <circle cx="100" cy="100" r="62" />
            <circle cx="100" cy="100" r="82" />
          </g>
        </svg>

        <div className="mp-brand-main">
          <p className="mp-eyebrow mp-reveal">The AL NASR Experience</p>
          <h2 className="mp-h2 mp-split">
            <Words text="A WORLD OF PREMIUM TASTE" />
          </h2>
          <p className="mp-lead mp-reveal">
            At AL NASR, we bring together carefully selected ingredients and exceptional quality to
            make every experience special.
          </p>
        </div>

        <ol className="mp-brand-list">
          {BRAND_POINTS.map((b) => (
            <li className="mp-brand-item" key={b.n}>
              <span className="mp-brand-n">{b.n}</span>
              <div>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mp-brand-cta">
          <Link to="/gift-hampers" className="mp-btn mp-btn-light">
            Explore Gift Hampers <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* =================== ADDED TO CART CONFIRMATION =================== */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="mp-toast"
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mp-toast-tick"><Check size={14} /></span>
            <span className="mp-toast-text">{toast}</span>
            <Link to={CART_ROUTE} className="mp-toast-link">View Cart</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}