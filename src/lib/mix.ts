import type { Product } from "@/types/catalog";

/**
 * Mélange les produits par catégorie, à tour de rôle (en gardant l'ordre de chaque catégorie) :
 * chaque univers apparaît dès les premiers produits, et aucun ne remplit seul le début de la liste.
 * `perCategory` limite le nombre de produits gardés par catégorie (pour un menu court).
 */
export function mixByCategory<T extends Pick<Product, "categoryId">>(products: T[], order?: string[], perCategory = Infinity): T[] {
  const ids = order ?? [...new Set(products.map((p) => p.categoryId))];
  const buckets = ids.map((id) => products.filter((p) => p.categoryId === id).slice(0, perCategory));
  const rest = products.filter((p) => !ids.includes(p.categoryId));
  const out: T[] = [];
  for (let i = 0; buckets.some((b) => i < b.length); i++) for (const b of buckets) if (b[i]) out.push(b[i]);
  return [...out, ...rest];
}
