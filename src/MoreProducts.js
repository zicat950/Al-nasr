/* =====================================================================
   AL-NASR · MORE PRODUCTS — animation & interaction logic (src/MoreProducts.js)
   ---------------------------------------------------------------------
   Used by MoreProducts.jsx:

       useEffect(() => initMoreProducts(rootRef.current), []);   // page animations
       flyToCart(imageBoxElement, imageUrl);                      // add-to-cart flight

   • initMoreProducts() returns a cleanup function (React calls it on
     unmount) that removes every GSAP tween, ScrollTrigger and listener.
   • "prefers-reduced-motion": nothing is animated, the page is simply shown.
   • Desktop (>= 821px) gets the full effect, mobile a lighter one.
   • 3D tilt only runs with a real mouse (hover + fine pointer).
   ===================================================================== */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ---------- subtle 3D tilt on every product card ---------- */
function attachTilt(root, max = 6) {
  const cleanups = [];

  root.querySelectorAll(".mp-tilt").forEach((el) => {
    gsap.set(el, { transformPerspective: 900, transformOrigin: "50% 50%" });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });

    const move = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * max * 2);
      rx(-py * max * 2);
      el.style.setProperty("--mx", `${(px + 0.5) * 100}%`); // light follows the mouse
      el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

/* ---------- Add-to-cart flight: the product photo flies into the navbar bag ---------- */
export function flyToCart(sourceEl, imageUrl) {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = document.querySelector('.nb-actions button[aria-label^="Shopping bag"]');
    if (!sourceEl || !target) return;

    const s = sourceEl.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const size = Math.min(92, Math.max(56, s.width * 0.4));
    const sx = s.left + s.width / 2 - size / 2;
    const sy = s.top + s.height / 2 - size / 2;
    const dx = t.left + t.width / 2 - size / 2 - sx;
    const dy = t.top + t.height / 2 - size / 2 - sy;

    const ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText = `position:fixed;left:${sx}px;top:${sy}px;width:${size}px;height:${size}px;z-index:2000;pointer-events:none;border-radius:50%;overflow:hidden;background:#F1F2EC;border:2px solid #B5A689;box-shadow:0 14px 30px -8px rgba(0,43,23,.55);`;
    if (imageUrl) {
      const im = document.createElement("img");
      im.src = imageUrl;
      im.alt = "";
      im.style.cssText = "width:100%;height:100%;object-fit:contain;padding:10%;";
      ghost.appendChild(im);
    }
    document.body.appendChild(ghost);

    // x and y use different eases so the path is a soft arc, not a straight line
    const done = () => ghost.remove();
    gsap.fromTo(ghost, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power2.out" });
    gsap.to(ghost, { x: dx, duration: 0.95, ease: "power1.inOut", delay: 0.05 });
    gsap.to(ghost, { y: dy, duration: 0.95, ease: "power3.in", delay: 0.05 });
    gsap.to(ghost, { scale: 0.18, opacity: 0.3, duration: 0.7, ease: "power2.in", delay: 0.3, onComplete: done });
    gsap.delayedCall(1.6, done); // safety net
  } catch (e) {
    /* decoration only — never block the cart */
  }
}

/* ---------- the whole page ---------- */
export function initMoreProducts(root) {
  if (!root) return () => {};

  const mm = gsap.matchMedia();

  const ctx = gsap.context(() => {
    mm.add(
      {
        full: "(prefers-reduced-motion: no-preference) and (min-width: 821px)",
        lite: "(prefers-reduced-motion: no-preference) and (max-width: 820px)",
        tilt: "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
      },
      (c) => {
        const { lite, tilt } = c.conditions;
        const rnd = gsap.utils.random;

        /* ============ 01 · CINEMATIC HERO ============ */
        const hero = gsap.timeline({ delay: 0.15, defaults: { ease: "power3.out" } });
        hero
          .from(".mp-hero-pattern", { opacity: 0, scale: 1.12, duration: 2 }, 0)
          .from(".mp-hero-glow", { opacity: 0, scale: 0.6, duration: 2.2 }, 0.1)
          .from(".mp-hero-kicker", { opacity: 0, y: 20, duration: 0.9 }, 0.3)
          .from(
            ".mp-hero-title .mp-char",
            { yPercent: 125, rotationX: -80, opacity: 0, duration: 1.15, stagger: 0.035, transformOrigin: "50% 100%" },
            0.4
          )
          .from(".mp-hero-sub, .mp-hero-desc, .mp-hero-cta", { opacity: 0, y: 26, duration: 1, stagger: 0.14 }, 1.05)
          .fromTo(
            ".mp-arch",
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.9, ease: "power4.inOut" },
            0.35
          )
          .from(".mp-arch .mp-photo", { scale: 1.3, duration: 2.2 }, 0.35)
          .from(".mp-ring", { opacity: 0, scale: 0.82, rotation: -40, duration: 2 }, 0.6)
          .from(
            ".mp-float",
            { opacity: 0, y: lite ? 40 : 80, scale: 0.6, duration: 1.5, stagger: 0.18 },
            1.0
          )
          .from(".mp-scroll-cue", { opacity: 0, y: 14, duration: 0.9 }, 1.6);

        // slow ring + soft floating products + drifting light
        gsap.to(".mp-ring", { rotation: 360, duration: 90, repeat: -1, ease: "none" });
        gsap.utils.toArray(".mp-float-in").forEach((el, i) => {
          gsap.to(el, {
            y: rnd(14, 24) * (i % 2 ? -1 : 1),
            rotation: rnd(-5, 5),
            duration: rnd(3.6, 5.4),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });
        gsap.utils.toArray(".mp-hero-glow i").forEach((el) => {
          gsap.to(el, {
            x: rnd(-50, 50),
            y: rnd(-40, 40),
            scale: rnd(0.9, 1.2),
            duration: rnd(8, 14),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });

        // parallax: pattern drifts slower than the content
        gsap.to(".mp-hero-pattern", {
          yPercent: lite ? 5 : 12,
          ease: "none",
          scrollTrigger: { trigger: ".mp-hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".mp-hero-stage", {
          yPercent: lite ? -3 : -8,
          ease: "none",
          scrollTrigger: { trigger: ".mp-hero", start: "top top", end: "bottom top", scrub: true },
        });

        /* ============ section transitions: rules + text reveals ============ */
        gsap.utils.toArray(".mp-rule").forEach((el) =>
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: "0% 50%",
            duration: 1.4,
            ease: "power3.inOut",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          })
        );
        gsap.utils.toArray(".mp-reveal").forEach((el) =>
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          })
        );
        gsap.utils.toArray(".mp-split").forEach((el) =>
          gsap.from(el.querySelectorAll(".mp-word-in"), {
            yPercent: 112,
            opacity: 0,
            duration: 1.05,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 87%", once: true },
          })
        );

        /* ============ 02 · COLLECTION — staggered card reveal ============ */
        gsap.set(".mp-card", { opacity: 0, y: lite ? 34 : 64, scale: 0.95 });
        ScrollTrigger.batch(".mp-card", {
          start: "top 93%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 1,
              ease: "power3.out",
              stagger: 0.11,
              overwrite: true,
            });
            const photos = batch.map((card) => card.querySelector(".mp-card-img .mp-photo")).filter(Boolean);
            gsap.from(photos, { scale: 1.18, duration: 1.6, ease: "power3.out", stagger: 0.11 });
          },
        });

        /* ============ 03 · SHOWCASE — image reveals + parallax ============ */
        const sc = gsap.timeline({ scrollTrigger: { trigger: ".mp-showcase", start: "top 68%", once: true } });
        sc.fromTo(
          ".mp-sc-a, .mp-sc-c",
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "power4.inOut", stagger: 0.25 }
        )
          .from(".mp-sc-a .mp-photo, .mp-sc-c .mp-photo", { scale: 1.3, duration: 2, ease: "power3.out", stagger: 0.25 }, 0)
          .from(".mp-sc-b", { opacity: 0, scale: 0.7, duration: 1.2, ease: "power3.out" }, 0.9)
          .from(".mp-sc-copy > *", { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: "power3.out" }, 0.5);

        gsap.utils.toArray(".mp-par").forEach((el) => {
          const s = Number(el.dataset.speed || 8) * (lite ? 0.5 : 1);
          gsap.fromTo(
            el,
            { yPercent: -s },
            {
              yPercent: s,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
        gsap.fromTo(
          ".mp-ghost",
          { xPercent: lite ? 4 : 10 },
          {
            xPercent: lite ? -8 : -16,
            ease: "none",
            scrollTrigger: { trigger: ".mp-showcase", start: "top bottom", end: "bottom top", scrub: true },
          }
        );

        /* ============ 04 · BRAND EXPERIENCE ============ */
        gsap.from(".mp-brand-item", {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.16,
          scrollTrigger: { trigger: ".mp-brand-list", start: "top 85%", once: true },
        });
        gsap.from(".mp-brand-star", {
          rotation: -90,
          scale: 0.6,
          opacity: 0,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".mp-brand", start: "top 70%", once: true },
        });

        /* ============ mouse-only 3D tilt ============ */
        return tilt ? attachTilt(root) : undefined;
      }
    );
  }, root);

  // images change the page height once loaded — re-measure
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);

  return () => {
    window.removeEventListener("load", refresh);
    mm.revert();
    ctx.revert();
  };
}

export default initMoreProducts;