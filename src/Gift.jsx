import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./gift.css";

/* ------------------------------------------------------------------
   IMAGES — imported from src/assets/gift
   This file is assumed to be in src/pages/ (so the path is ../assets/gift/).
   If gift.jsx sits directly inside src/, change "../assets" to "./assets".
------------------------------------------------------------------- */
import heroGift from "./assets/gift/hero-gift.png";
import nutsSmall from "./assets/gift/nuts.png";
import dates from "./assets/gift/dates.png";
import datesAjwaMedjool from "./assets/gift/dates-ajwa-medjool.png";
import nutsHamper from "./assets/gift/nuts-hamber.png";
import datesNutsCombo from "./assets/gift/dates-nuts-combo.png";
import chocolateBox from "./assets/gift/chocolate-box.png";
import chocolateDetails from "./assets/gift/chocolate-details.png";
import mixed from "./assets/gift/mixed.png";
import custom from "./assets/gift/custom.png";
import detailPackaging from "./assets/gift/detail-packaging.png";
import detailRibbon from "./assets/gift/detail-ribbon.png";
import detailArrangement from "./assets/gift/detail-arrangement.png";
import finalHamper from "./assets/gift/final-hamper.png";

gsap.registerPlugin(ScrollTrigger);

const IMG = {
  hero: heroGift,
  heroSmall: nutsSmall,
  dates: dates,
  datesAlt: datesAjwaMedjool,
  nuts: nutsHamper,
  combo: datesNutsCombo,
  chocolate: chocolateBox,
  chocolateAlt: chocolateDetails,
  mixed: mixed,
  custom: custom,
  detailBox: detailPackaging,
  detailRibbon: detailRibbon,
  detailArrange: detailArrangement,
  finale: finalHamper,
};

const CATEGORIES = [
  {
    no: "01",
    variant: "split-right",
    title: "Premium Dates Gift Boxes",
    text: "An elegant selection of premium dates, carefully presented in beautiful gift packaging.",
    note: "Ajwa · Medjool · Safawi · Mabroom",
    img: IMG.dates,
    img2: IMG.datesAlt,
    alt: "Premium dates arranged in an AL NASR gift box",
  },
  {
    no: "02",
    variant: "split-left",
    title: "Nuts & Dry Fruits Hampers",
    text: "A delightful assortment of premium nuts and carefully selected dry fruits.",
    note: "Almonds · Pistachios · Cashews · Walnuts · Raisins",
    img: IMG.nuts,
    alt: "Nuts and dry fruits gift hamper",
  },
  {
    no: "03",
    variant: "full",
    title: "Dates & Nuts Combo Boxes",
    text: "The perfect combination of premium dates and delicious nuts in one beautifully presented gift.",
    note: "Separate compartments for dates, almonds, pistachios and cashews",
    img: IMG.combo,
    alt: "Open gift box with dates and nuts in compartments",
  },
  {
    no: "04",
    variant: "stagger",
    title: "Chocolate Gift Boxes",
    text: "Delightful chocolate selections presented in sophisticated gift packaging.",
    note: "A curated range of our chocolate brands",
    img: IMG.chocolate,
    img2: IMG.chocolateAlt,
    alt: "Luxury chocolate gift box",
  },
  {
    no: "05",
    variant: "overlap",
    title: "Premium Mixed Gift Hampers",
    text: "A thoughtfully arranged combination of dates, nuts, dry fruits and chocolates.",
    note: "The complete AL NASR hamper",
    img: IMG.mixed,
    alt: "Large AL NASR mixed gift hamper",
  },
  {
    no: "06",
    variant: "dark",
    title: "Customized Gift Boxes",
    text: "Create a meaningful gift with your preferred selection of dates, nuts, dry fruits and chocolates.",
    note: "Your selection, our packaging",
    img: IMG.custom,
    alt: "Open luxury gift box ready for a custom selection",
  },
];

const DETAILS = [
  { img: IMG.detailBox, label: "Gift box packaging", alt: "Close-up of AL NASR gift box packaging" },
  { img: IMG.detailRibbon, label: "Ribbons & finishing", alt: "Champagne ribbon on a gift box" },
  { img: IMG.detailArrange, label: "Dates, nuts & chocolates", alt: "Beautifully arranged dates, nuts and chocolates" },
];

function Img({ src, alt, eager = false, parallax = false }) {
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      data-parallax={parallax ? "" : undefined}
      onError={(e) => {
        e.currentTarget.style.opacity = 0;
      }}
    />
  );
}

export default function Gift() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 901px)",
      },
      (ctx) => {
        const { motion, wide } = ctx.conditions;
        if (!motion) return;

        // Hero: one orchestrated sequence
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.fromTo(
          ".g-hero__main",
          { clipPath: "inset(100% 0 0 0)" },
          { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "power4.inOut" }
        )
          .fromTo(".g-hero__main img", { scale: 1.25 }, { scale: 1, duration: 1.8 }, 0)
          .fromTo(
            ".g-hero__title .line > span",
            { yPercent: 110 },
            { yPercent: 0, duration: 1, stagger: 0.12 },
            0.5
          )
          .fromTo(
            ".g-hero__fade",
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 },
            1
          )
          .fromTo(
            ".g-hero__small",
            { clipPath: "inset(0 0 0 100%)" },
            { clipPath: "inset(0 0 0 0%)", duration: 1.1, ease: "power4.inOut" },
            1.1
          );

        // Image mask reveals
        gsap.utils.toArray(".g-mask").forEach((el) => {
          const img = el.querySelector("img");
          gsap.fromTo(
            el,
            { clipPath: "inset(0 0 100% 0)" },
            {
              clipPath: "inset(0 0 0% 0)",
              duration: 1.3,
              ease: "power4.inOut",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }
          );
          if (img && !img.hasAttribute("data-parallax"))
            gsap.fromTo(
              img,
              { scale: 1.18 },
              {
                scale: 1,
                duration: 1.6,
                ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              }
            );
        });

        // Soft text reveals
        gsap.utils.toArray("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }
          );
        });

        // Subtle parallax (desktop only)
        if (wide) {
          gsap.utils.toArray("img[data-parallax]").forEach((img) => {
            gsap.fromTo(
              img,
              { yPercent: -7 },
              {
                yPercent: 7,
                ease: "none",
                scrollTrigger: {
                  trigger: img.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              }
            );
          });
        }
      },
      root
    );

    return () => mm.revert();
  }, []);

  return (
    <main className="gift-page" ref={root}>
      {/* ============ HERO ============ */}
      <section className="g-hero">
        <div className="g-hero__text">
          <p className="g-kicker g-hero__fade">AL NASR | The Art of Gifting</p>
          <h1 className="g-hero__title" aria-label="The beauty of giving.">
            <span className="line"><span>The beauty</span></span>
            <span className="line"><span>of giving.</span></span>
          </h1>
          <p className="g-hero__desc g-hero__fade">
            Beautifully curated dates, premium nuts, delightful chocolates and thoughtfully designed gift hampers.
            Discover gifting that makes every moment special.
          </p>
          <span className="g-hero__rule g-hero__fade" aria-hidden="true" />
        </div>

        <div className="g-hero__visual">
          <div className="g-hero__main g-ph">
            <Img src={IMG.hero} alt="Luxury AL NASR gift box with dates, nuts and chocolates" eager />
          </div>
          <div className="g-hero__small g-ph">
            <Img src={IMG.heroSmall} alt="Pistachios, almonds and premium dates" eager />
          </div>
        </div>
      </section>

      {/* ============ COLLECTION ============ */}
      <section className="g-collection">
        <header className="g-collection__head">
          <h2 data-reveal>Our Gifting Collection</h2>
          <p data-reveal>Thoughtfully selected. Beautifully presented.</p>
        </header>

        {CATEGORIES.map((c) => (
          <article key={c.no} className={`g-cat g-cat--${c.variant}`}>
            <div className="g-cat__text">
              <span className="g-cat__no" data-reveal>{c.no}</span>
              <h3 data-reveal>{c.title}</h3>
              <p data-reveal>{c.text}</p>
              <small data-reveal>{c.note}</small>
            </div>

            <div className="g-cat__media g-mask g-ph">
              <Img src={c.img} alt={c.alt} parallax />
            </div>

            {c.img2 && (
              <div className="g-cat__media2 g-mask g-ph">
                <Img src={c.img2} alt="" />
              </div>
            )}
          </article>
        ))}
      </section>

      {/* ============ DETAILS ============ */}
      <section className="g-details">
        <div className="g-details__head">
          <h2 data-reveal>Every detail matters.</h2>
          <p data-reveal>
            From carefully selected products to elegant packaging, every AL NASR gift is designed to make giving
            feel special.
          </p>
        </div>

        <div className="g-details__grid">
          {DETAILS.map((d, i) => (
            <figure key={d.label} className={`g-detail g-detail--${i + 1}`}>
              <div className="g-mask g-ph">
                <Img src={d.img} alt={d.alt} />
              </div>
              <figcaption data-reveal>{d.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ============ FINALE ============ */}
      <section className="g-final">
        <div className="g-final__media g-ph">
          <Img src={IMG.finale} alt="AL NASR luxury gift hamper" parallax />
        </div>
        <div className="g-final__text">
          <h2 data-reveal>Give something beautiful.</h2>
          <p data-reveal>AL NASR — Thoughtful selections. Timeless gifting.</p>
        </div>
      </section>
    </main>
  );
}