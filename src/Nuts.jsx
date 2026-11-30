import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Heart, ShoppingBag, ArrowRight, Check } from "lucide-react";

import { useCart } from "./CartContext";
import {
  NUTS_PRODUCTS,
  IMAGES,
  CURRENCY,
  WEIGHTS,
  WEIGHT_LABELS,
  getPrice,
  isPurchasable,
} from "./nutsData";
import "./Nuts.css";

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/*  FILTERS  (the navbar links use /nuts-dry-fruits?type=...)          */
/* ------------------------------------------------------------------ */
const TYPES = {
  almonds: { label: "Almonds", test: /almond/ },
  cashews: { label: "Cashews", test: /cashew/ },
  pistachios: { label: "Pistachios", test: /pista/ },
  walnuts: { label: "Walnuts", test: /walnut/ },
  hazelnuts: { label: "Hazelnuts", test: /hazel/ },
  pecans: { label: "Pecans", test: /pecan/ },
  "dried-fruits": {
    label: "Dried Fruits",
    test: /mango|blackberry|jackfruit|kishmish|dry-dates|munnaka|kiwi|strawberry|pineapple|vegetable/,
  },
  "mixed-nuts": { label: "Mixed Nuts", test: /mix/ },
  seeds: { label: "Seeds & Beans", test: /seed|protein/ },
};

const CATEGORY_CARDS = [
  { type: "almonds", text: "Crisp, naturally sweet and gently roasted." },
  { type: "cashews", text: "Creamy whole cashews, plain or peppered." },
  { type: "pistachios", text: "Vivid green pistachios, in shell or shelled." },
  { type: "walnuts", text: "Tender kernels with a mellow, sweet depth." },
  { type: "dried-fruits", text: "Mango, kiwi, strawberry, raisins and more." },
  { type: "seeds", text: "Sunflower, pumpkin, flax and protein beans." },
];

const firstImage = (type) => {
  const hit = NUTS_PRODUCTS.find((p) => TYPES[type].test.test(p.id.toLowerCase()) && p.img);
  return hit ? hit.img : "";
};

/* ------------------------------------------------------------------ */
/*  SMALL PIECES                                                       */
/* ------------------------------------------------------------------ */

/* Image that falls back to the beige placeholder if the file is missing */
function Img({ src, alt = "" }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <div className="nx-ph" role="img" aria-label={alt} />;
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

/* Splits a line into masked words for the hero reveal */
const Words = ({ text }) =>
  text.split(" ").map((w, i) => (
    <span className="nx-word" key={i}>
      <span className="nx-word-in">{w}</span>{" "}
    </span>
  ));

const DUST = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  size: 3 + (i % 4),
}));

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */
export default function Nuts() {
  const rootRef = useRef(null);
  const toastTimer = useRef(null);
  const cart = useCart();
  const [params] = useSearchParams();
  const type = params.get("type");
  const activeType = type && TYPES[type] ? type : null;

  const [weights, setWeights] = useState({}); // { productId: "100g" | "1kg" }
  const [liked, setLiked] = useState({});
  const [toast, setToast] = useState("");

  const products = useMemo(() => {
    if (!activeType) return NUTS_PRODUCTS;
    return NUTS_PRODUCTS.filter((p) => TYPES[activeType].test.test(p.id.toLowerCase()));
  }, [activeType]);

  const heroImg = IMAGES["nut-almonds"] || firstImage("almonds");
  const cuts = [
    { src: IMAGES["nut-pistachios"], style: { width: "17%", height: "17%", left: "6%", top: "14%" } },
    { src: IMAGES["nut-cashew-240"], style: { width: "15%", height: "15%", right: "4%", top: "22%" } },
    { src: IMAGES["nut-walnut"], style: { width: "16%", height: "16%", left: "12%", bottom: "8%" } },
    { src: IMAGES["nut-dried-strawberry"], style: { width: "14%", height: "14%", right: "10%", bottom: "6%" } },
  ];

  const scrollToShop = () =>
    document.getElementById("nx-shop")?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* when a navbar link such as ?type=cashews is opened, jump to the products */
  useEffect(() => {
    if (!activeType) return undefined;
    const t = setTimeout(scrollToShop, 350);
    return () => clearTimeout(t);
  }, [activeType]);

  /* ---------- animations: scoped + reverted, so they are safe in StrictMode ---------- */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;

    const ctx = gsap.context(() => {
      // hero headline: words slide up out of their masks
      gsap.from(".nx-hero-title .nx-word-in", {
        yPercent: 110,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.09,
        delay: 0.1,
      });
      gsap.from(".nx-hero-kicker, .nx-hero-sub, .nx-hero-desc, .nx-hero-copy .nx-btn", {
        y: 18,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.1,
        delay: 0.5,
      });
      gsap.from(".nx-stage-inner", { scale: 0.9, opacity: 0, duration: 1.3, ease: "power3.out", delay: 0.2 });

      // floating nuts and dust: loops that never hide anything
      gsap.utils.toArray(".nx-cut").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 ? 16 : -16,
          rotation: i % 2 ? 8 : -8,
          duration: 3 + i * 0.6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });
      gsap.utils.toArray(".nx-dust i").forEach((el, i) => {
        gsap.to(el, {
          y: -30 - (i % 5) * 8,
          x: i % 2 ? 14 : -14,
          duration: 4 + (i % 4),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // one scroll reveal: the category cards
      gsap.from(".nx-cat", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".nx-cats", start: "top 88%", once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (p) => {
    const w = weights[p.id] || WEIGHTS[0];
    const price = getPrice(p, w);
    if (price === null) return;
    cart.add({
      id: `${p.id}-${w}`, // each weight is its own cart line
      name: `${p.name} (${WEIGHT_LABELS[w]})`,
      category: "Nuts & Dry Fruits",
      price,
      slug: p.id,
      weight: w,
      image: p.img,
    });
    showToast(`${p.name} · ${WEIGHT_LABELS[w]} added to your bag`);
  };

  return (
    <div className="nx-page" ref={rootRef}>
      {/* ============ 01 · HERO ============ */}
      <section className="nx-hero" aria-label="Nuts and dry fruits">
        <div className="nx-hero-arch" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="0.25">
            <path d="M20 100 V45 a30 30 0 0 1 60 0 V100" />
            <path d="M28 100 V46 a22 22 0 0 1 44 0 V100" />
          </svg>
        </div>
        <div className="nx-dust" aria-hidden="true">
          {DUST.map((d, i) => (
            <i key={i} style={{ left: d.left, top: d.top, width: d.size, height: d.size }} />
          ))}
        </div>

        <div className="nx-hero-copy">
          <p className="nx-hero-kicker">AL NASR · Nuts &amp; Dry Fruits</p>
          <h1 className="nx-hero-title">
            <Words text="Fine nuts, gathered with care" />
          </h1>
          <p className="nx-hero-sub">Roasted, dried and packed for gifting</p>
          <p className="nx-hero-desc">
            From buttery cashews to vivid pistachios and sun-sweet dried fruit, every pack is sold in 100g and 1kg sizes.
          </p>
          <button type="button" className="nx-btn nx-btn-solid" onClick={scrollToShop}>
            Shop all nuts
          </button>
        </div>

        <div className="nx-stage">
          <div className="nx-stage-inner">
            <div className="nx-comp">
              <Img src={heroImg} alt="Almonds" />
            </div>
            {cuts.map((c, i) => (
              <div className="nx-cut" key={i} style={c.style} aria-hidden="true">
                <Img src={c.src} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ 02 · CATEGORIES ============ */}
      <section className="nx-section nx-collection" aria-labelledby="nx-collection-title">
        <div className="nx-head">
          <p className="nx-eyebrow">The collection</p>
          <h2 className="nx-h2" id="nx-collection-title">Choose your favourite</h2>
          <p className="nx-lead">Pick a collection to see only those products.</p>
        </div>
        <div className="nx-cats">
          {CATEGORY_CARDS.map((c) => (
            <Link key={c.type} to={`/nuts-dry-fruits?type=${c.type}`} className="nx-cat">
              <div className="nx-cat-img">
                <div className="nx-cat-zoom">
                  <Img src={firstImage(c.type)} alt={TYPES[c.type].label} />
                </div>
              </div>
              <div className="nx-cat-body">
                <h3>{TYPES[c.type].label}</h3>
                <p>{c.text}</p>
                <span className="nx-cat-link">
                  View products <ArrowRight size={14} strokeWidth={1.4} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ 03 · SHOP ============ */}
      <section className="nx-section nx-shop" id="nx-shop" aria-labelledby="nx-shop-title">
        <div className="nx-head">
          <p className="nx-eyebrow">Shop</p>
          <h2 className="nx-h2" id="nx-shop-title">
            {activeType ? TYPES[activeType].label : "All nuts & dry fruits"}
          </h2>
          {activeType && (
            <p className="nx-lead">
              <Link to="/nuts-dry-fruits" style={{ color: "inherit", textDecoration: "underline" }}>
                Show all products
              </Link>
            </p>
          )}
        </div>

        {products.length === 0 ? (
          <p className="nx-lead">
            No products in this collection yet.{" "}
            <Link to="/nuts-dry-fruits" style={{ color: "inherit", textDecoration: "underline" }}>
              See all nuts
            </Link>
          </p>
        ) : (
          <div className="nx-shop-grid">
            {products.map((p) => {
              const w = weights[p.id] || WEIGHTS[0];
              const price = getPrice(p, w);
              const buyable = isPurchasable(p);
              return (
                <article className="nx-prod" key={p.id}>
                  <div className="nx-prod-img">
                    <button
                      type="button"
                      className={`nx-heart ${liked[p.id] ? "on" : ""}`}
                      aria-pressed={!!liked[p.id]}
                      aria-label={liked[p.id] ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
                      onClick={() => setLiked((s) => ({ ...s, [p.id]: !s[p.id] }))}
                    >
                      <Heart size={18} strokeWidth={1.5} fill={liked[p.id] ? "currentColor" : "none"} />
                    </button>
                    <Img src={p.img} alt={p.name} />
                  </div>
                  <h3>{p.name}</h3>
                  <p className="nx-prod-desc">{p.desc}</p>
                  <div className="nx-weights" role="group" aria-label={`Size for ${p.name}`}>
                    {WEIGHTS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={opt === w ? "active" : ""}
                        aria-pressed={opt === w}
                        onClick={() => setWeights((s) => ({ ...s, [p.id]: opt }))}
                      >
                        {WEIGHT_LABELS[opt]}
                      </button>
                    ))}
                  </div>
                  <div className="nx-prod-foot">
                    <strong>{price !== null ? `${CURRENCY}${price.toLocaleString("en-IN")}` : "Price soon"}</strong>
                    <button
                      type="button"
                      className="nx-btn nx-btn-solid nx-add"
                      disabled={!buyable}
                      onClick={() => addToCart(p)}
                    >
                      <ShoppingBag size={14} strokeWidth={1.5} /> Add to bag
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ============ 04 · GIFTING ============ */}
      <section className="nx-gift" aria-labelledby="nx-gift-title">
        <div className="nx-gift-media">
          <div className="nx-gift-main">
            <Img src={IMAGES["nut-pistachios"]} alt="Pistachios" />
            <span className="nx-ribbon" aria-hidden="true" />
          </div>
          <div className="nx-gift-sub">
            <Img src={IMAGES["nut-roasted-almonds"]} alt="Roasted almonds" />
          </div>
        </div>
        <div>
          <p className="nx-eyebrow">Gifting</p>
          <h2 className="nx-h2" id="nx-gift-title">Nuts, wrapped as a gift</h2>
          <p className="nx-lead" style={{ marginLeft: 0 }}>
            Pair your favourites with dates and chocolates in a hamper made for weddings, festivals and corporate gifting.
          </p>
          <Link to="/gift-hampers" className="nx-btn nx-btn-solid">
            Explore gift hampers
          </Link>
        </div>
      </section>

      {toast && (
        <div className="nx-toast" role="status" aria-live="polite">
          <Check size={16} strokeWidth={1.8} /> {toast}
        </div>
      )}
    </div>
  );
}