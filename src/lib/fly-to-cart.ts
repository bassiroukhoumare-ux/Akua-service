"use client";

/**
 * Animation « le produit s'envole vers le panier » : une vignette de la photo part du produit,
 * décrit une courbe et plonge dans l'icône du panier visible (en-tête sur ordinateur, barre du bas sur téléphone),
 * qui rebondit à l'arrivée. Renvoie la durée en ms (0 si l'animation n'a pas lieu).
 */
const DURATION = 820;

function visibleTarget(): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")];
  return (
    all.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
    }) ?? null
  );
}

export function flyToCart(source: Element | null): number {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const target = visibleTarget();
  const img = source?.querySelector("img");
  if (!target || !img) return 0;

  const from = img.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width < 4 || from.bottom < 0 || from.top > window.innerHeight) return 0;

  // vignette de départ : carré centré sur la photo, 150 px au plus
  const size = Math.min(150, from.width, from.height);
  const x0 = from.left + from.width / 2 - size / 2;
  const y0 = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - (x0 + size / 2);
  const dy = to.top + to.height / 2 - (y0 + size / 2);
  const end = Math.max(18, to.width) / size;

  // deux couches : l'une glisse à l'horizontale, l'autre monte puis plonge (trajectoire en arc)
  const outer = document.createElement("div");
  outer.setAttribute("aria-hidden", "true");
  Object.assign(outer.style, { position: "fixed", left: `${x0}px`, top: `${y0}px`, width: `${size}px`, height: `${size}px`, zIndex: "90", pointerEvents: "none" });
  const inner = document.createElement("div");
  Object.assign(inner.style, {
    width: "100%",
    height: "100%",
    borderRadius: "14px",
    background: "#fff",
    border: "1px solid rgb(31 91 255 / 0.35)",
    boxShadow: "0 0 0 4px rgb(31 91 255 / 0.12)",
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
  });
  const pic = document.createElement("img");
  pic.src = img.currentSrc || img.src;
  pic.alt = "";
  Object.assign(pic.style, { width: "84%", height: "84%", objectFit: "contain" });
  inner.appendChild(pic);
  outer.appendChild(inner);
  document.body.appendChild(outer);

  // panier en haut (ordinateur) : grand arc ; panier en bas (téléphone) : léger envol avant la descente
  const lift = dy < 0 ? Math.min(140, Math.max(60, Math.abs(dy) * 0.35)) : 36;
  outer.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: DURATION, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards" });
  const fly = inner.animate(
    [
      { transform: "translateY(0) scale(1) rotate(0deg)", opacity: 1, borderRadius: "14px" },
      { transform: `translateY(${-lift}px) scale(0.78) rotate(-8deg)`, opacity: 1, offset: 0.32 },
      { transform: `translateY(${dy}px) scale(${end}) rotate(6deg)`, opacity: 0.25, borderRadius: "50%" },
    ],
    { duration: DURATION, easing: "cubic-bezier(0.5, 0, 0.75, 0.2)", fill: "forwards" },
  );
  fly.onfinish = () => {
    outer.remove();
    target.animate(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "scale(1.32) rotate(-10deg)", offset: 0.35 },
        { transform: "scale(0.92) rotate(4deg)", offset: 0.7 },
        { transform: "scale(1) rotate(0deg)" },
      ],
      { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };
  return DURATION;
}
