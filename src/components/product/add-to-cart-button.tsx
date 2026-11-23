"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btn } from "@/lib/btn";
import { cn } from "@/lib/utils";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { flyToCart } from "@/lib/fly-to-cart";
import type { Product } from "@/types/catalog";

type CartProduct = Pick<Product, "id" | "slug" | "name" | "price" | "categoryId" | "images">;

export function useAddToCart() {
  const add = useCart((s) => s.add);
  const notify = useUI((s) => s.notifyAdded);
  // source : la photo d'où part l'animation vers le panier (la confirmation s'affiche à l'arrivée)
  return (product: CartProduct, quantity = 1, source?: Element | null) => {
    // le produit entre dans le panier au moment où il touche l'icône : le compteur change à l'arrivée
    const commit = () => {
      add({ productId: product.id, slug: product.slug, name: product.name, price: product.price, categoryId: product.categoryId, image: product.images[0] }, quantity);
      notify({ name: product.name, price: product.price, image: product.images[0], quantity });
    };
    const ms = flyToCart(source ?? null);
    if (ms) window.setTimeout(commit, ms);
    else commit();
  };
}

interface AddToCartButtonProps {
  product: CartProduct;
  variant?: "icon" | "outline" | "full" | "compact" | "block";
  quantity?: number;
  className?: string;
  label?: string;
}

/** Ajoute au panier et affiche la confirmation. */
export function AddToCartButton({ product, variant = "outline", quantity = 1, className, label = "Ajouter" }: AddToCartButtonProps) {
  const addToCart = useAddToCart();
  const [done, setDone] = useState(false);

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    // photo de la carte produit, sinon photo principale de la fiche produit
    const source = (e.currentTarget as HTMLElement).closest("[data-fly-source]") ?? document.querySelector("[data-fly-image]");
    addToCart(product, quantity, source);
    setDone(true);
    window.setTimeout(() => setDone(false), 1500);
  }

  // carte produit : pastille ronde sur les cartes étroites, « Ajouter » avec l'icône quand la carte est assez large
  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Ajouter ${product.name} au panier`}
        className={cn(
          "glow-ink relative inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-0 text-[13px] font-semibold text-akua-white transition-[background-color,box-shadow,transform] duration-300 active:scale-95 @min-[250px]:px-4",
          done ? "bg-akua-blue" : "bg-akua-ink hover:bg-akua-blue",
          className,
        )}
      >
        {done ? <Check aria-hidden className="size-[18px]" strokeWidth={2.5} /> : <ShoppingBag aria-hidden className="size-[17px]" strokeWidth={2} />}
        <span className="hidden @min-[250px]:inline">{done ? "Ajouté" : label}</span>
      </button>
    );
  }

  /*
   * Bouton bleu. Au survol du bouton lui-même (souris uniquement, groupe nommé « atc » : la carte n'a aucun effet) :
   * le fond passe au noir, le texte glisse et s'efface, l'icône du panier se recentre avec un petit rebond,
   * et un reflet traverse le bouton. Aucune ombre. Juste après l'ajout : bleu avec la coche « Ajouté ».
   */
  const base =
    "group/atc relative isolate inline-flex items-center justify-center overflow-hidden bg-akua-blue font-semibold text-akua-white transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]";
  const hover = !done && "hover:bg-akua-ink";
  const sheen = !done && (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3 -translate-x-full -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.22),transparent)] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/atc:translate-x-[400%]" />
  );
  const icon = (size: string, hideNarrow = false) =>
    done ? (
      <Check aria-hidden className={cn(size, "shrink-0")} strokeWidth={2.5} />
    ) : (
      <ShoppingBag
        aria-hidden
        className={cn(size, "shrink-0 group-hover/atc:block group-hover/atc:animate-[akua-bag-pop_0.6s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:group-hover/atc:animate-none", hideNarrow && "hidden @min-[150px]:block")}
        strokeWidth={2}
      />
    );
  const text = (t: string, gap: string) => (
    <span
      className={cn(
        "max-w-[220px] overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform,filter,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        gap,
        !done && "group-hover/atc:ml-0 group-hover/atc:max-w-0 group-hover/atc:translate-x-3 group-hover/atc:opacity-0 group-hover/atc:blur-[3px]",
      )}
    >
      {t}
    </span>
  );

  // carte produit : bouton sur toute la largeur
  if (variant === "block") {
    return (
      <button type="button" onClick={onClick} aria-label={`Ajouter ${product.name} au panier`} className={cn(base, hover, "flex h-10 w-full rounded-[8px] px-1.5 text-[12px] @min-[150px]:text-[13px]", className)}>
        {sheen}
        {icon("size-4", true)}
        {text(done ? "Ajouté" : label, "@min-[150px]:ml-2")}
      </button>
    );
  }

  // barre fixe sur mobile : bouton rond, icône seule
  if (variant === "icon") {
    return (
      <button type="button" onClick={onClick} aria-label={`Ajouter ${product.name} au panier`} className={cn(base, hover, "size-11 shrink-0 rounded-[10px]", className)}>
        {sheen}
        {icon("size-5")}
      </button>
    );
  }

  // fiche produit : grand bouton
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ajouter ${product.name} au panier`}
      className={cn(base, hover, "h-11 rounded-[10px] px-5 text-[14px]", variant === "full" && "w-full", className)}
    >
      {sheen}
      {icon("size-[18px]")}
      {text(done ? "Ajouté" : label, "ml-2")}
    </button>
  );
}

/** « Commander » : ajoute au panier puis ouvre la page de commande. */
export function BuyNowButton({ product, quantity = 1, className, label = "Commander" }: { product: CartProduct; quantity?: number; className?: string; label?: string }) {
  const add = useCart((s) => s.add);
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add({ productId: product.id, slug: product.slug, name: product.name, price: product.price, categoryId: product.categoryId, image: product.images[0] }, quantity);
        router.push("/panier");
      }}
      className={btn({ variant: "dark", size: "md", className })}
    >
      <span className="relative z-[2]">{label}</span>
    </button>
  );
}
