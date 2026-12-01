/* AL-NASR · MORE PRODUCTS — NO-ANIMATION TEST VERSION */
import { gsap } from "gsap";

export function flyToCart(sourceEl, imageUrl) {
  try {
    const target = document.querySelector('.nb-actions button[aria-label^="Shopping bag"]');
    if (!sourceEl || !target) return;
    const s = sourceEl.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const size = 64;
    const sx = s.left + s.width / 2 - size / 2;
    const sy = s.top + s.height / 2 - size / 2;
    const ghost = document.createElement("div");
    ghost.style.cssText = `position:fixed;left:${sx}px;top:${sy}px;width:${size}px;height:${size}px;z-index:2000;pointer-events:none;border-radius:50%;overflow:hidden;background:#F1F2EC;border:2px solid #B5A689;`;
    if (imageUrl) {
      const im = document.createElement("img");
      im.src = imageUrl;
      im.style.cssText = "width:100%;height:100%;object-fit:contain;padding:10%;";
      ghost.appendChild(im);
    }
    document.body.appendChild(ghost);
    gsap.to(ghost, {
      x: t.left + t.width / 2 - size / 2 - sx,
      y: t.top + t.height / 2 - size / 2 - sy,
      scale: 0.2,
      opacity: 0.3,
      duration: 0.9,
      ease: "power2.inOut",
      onComplete: () => ghost.remove(),
    });
  } catch (e) {}
}

export function initMoreProducts() {
  return () => {};
}

export default initMoreProducts;