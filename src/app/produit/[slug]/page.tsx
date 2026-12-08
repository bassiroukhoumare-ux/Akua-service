import { Check, PackageCheck, PackageOpen, ShieldCheck, Store, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCarousel } from "@/components/home/product-carousel";
import { StockText } from "@/components/product/product-card";
import { ProductGallery, PurchaseBox } from "@/components/product/product-purchase";
import { ProductRating } from "@/components/product/rating-stars";
import { ReviewsSection } from "@/components/product/reviews-section";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { getCategoryById, getProductBySlug, getRelatedProducts, loadCatalog, PLATFORM_LABELS } from "@/lib/catalog";
import { Money } from "@/components/currency";
import { CONDITION_LABEL, discountPercent, formatFCFA, PACKAGING_LABEL } from "@/lib/format";
import { getCategoryIcon } from "@/lib/icons";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await loadCatalog()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return { title: p.name, description: `${p.shortDescription} ${formatFCFA(p.price)}. Livraison et expédition possibles.`, openGraph: { images: p.images[0] ? [p.images[0]] : [] } };
}

const STOCK_LABEL = { en_stock: "En stock", stock_faible: "Stock limité", rupture: "Rupture", sur_commande: "Sur commande" } as const;

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const [category, related, { products: allProducts }] = await Promise.all([getCategoryById(product.categoryId), getRelatedProducts(product), loadCatalog()]);
  const pct = discountPercent(product.price, product.compareAtPrice);
  const CatIcon = getCategoryIcon(category?.icon);
  const groupName = category?.groups?.find((g) => g.slug === product.group)?.name;
  const isNew = product.condition === "neuf";
  const compat = product.compatibility ?? [...product.platforms.map((p) => PLATFORM_LABELS[p]), ...(product.otherPlatforms ?? [])];
  // produits liés, puis mis en avant, puis le reste du catalogue : toujours 8 (2 lignes complètes sur ordinateur)
  const more = [...related, ...allProducts.filter((p) => p.isFeatured), ...allProducts]
    .filter((p) => p.id !== product.id)
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => `${SITE_URL}${i}`),
    brand: { "@type": "Organization", name: SITE_NAME },
    itemCondition: isNew ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "XOF",
      availability: product.stockStatus === "rupture" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${SITE_URL}/produit/${product.slug}`,
    },
  };

  const specs = [
    { k: "Catégorie", v: [category?.name, groupName].filter(Boolean).join(" · ") },
    { k: "État", v: CONDITION_LABEL[product.condition] },
    ...(product.packaging ? [{ k: "Emballage", v: PACKAGING_LABEL[product.packaging] }] : []),
    { k: "Compatibilité", v: compat.join(", ") },
    { k: "Disponibilité", v: STOCK_LABEL[product.stockStatus] },
  ];

  const infos = [
    { icon: Truck, t: "Livraison ou retrait en boutique", d: "Livraison et expédition possibles : nous voyons avec vous sur WhatsApp l'envoi vers votre pays, les frais et le délai." },
    ...(product.warranty === false ? [] : [{ icon: ShieldCheck, t: "Garantie", d: product.warrantyLabel ? `Produit testé et garanti ${product.warrantyLabel}.` : "Tous nos produits sont testés et garantis." }]),
    ...(product.wholesale === false ? [] : [{ icon: Store, t: "Vente en gros", d: "Revendeur, entreprise ou école ? Demandez un devis : tarifs dégressifs selon les quantités, livraison et expédition possibles." }]),
  ];

  return (
    <>
      <div className="container-akua pt-5 pb-40 md:pt-8 lg:pb-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[13px] text-akua-gray-500">
          <Link href="/" className="hover:text-akua-ink">
            Accueil
          </Link>
          <span aria-hidden>/</span>
          <Link href={`/boutique/${category?.slug ?? ""}`} className="hover:text-akua-ink">
            {category?.name}
          </Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-akua-ink">{product.name}</span>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <ProductGallery product={product} />

          <div className="min-w-0 lg:pt-2">
            <Link href={`/boutique/${category?.slug ?? ""}${groupName ? `?type=${product.group}` : ""}`} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-akua-gray-200 px-3 text-[12.5px] font-medium hover:border-akua-ink">
              <CatIcon aria-hidden className="size-3.5 text-akua-blue" /> {groupName ?? category?.name}
            </Link>
            <h1 className="mt-4 text-[30px] leading-[1.08] font-extrabold tracking-[-0.03em] md:text-[42px]">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href="#avis" className="hover:underline">
                <ProductRating productId={product.id} size="size-4" className="text-[13.5px]" />
              </a>
              <StockText product={product} className="text-[13.5px]" />
            </div>

            {/* prix de vente mis en avant, ancien prix barré en dessous */}
            <div className="mt-6">
              <p className={pct ? "text-[40px] leading-none font-extrabold tracking-[-0.03em] text-akua-blue md:text-[48px]" : "text-[40px] leading-none font-extrabold tracking-[-0.03em] md:text-[48px]"}><Money amount={product.price} /></p>
              {product.compareAtPrice && (
                <p className="mt-2.5 flex items-center gap-2.5">
                  <span className="text-[16px] text-akua-gray-500 line-through tabular-nums"><Money amount={product.compareAtPrice} /></span>
                  <span className="rounded-full bg-akua-red px-2.5 py-1 text-[12.5px] font-bold text-akua-white">-{pct} %</span>
                </p>
              )}
            </div>

            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-akua-gray-500">{product.shortDescription}</p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {compat.map((x) => (
                <span key={x} className="rounded-full bg-akua-tile px-3 py-1.5 text-[12.5px] font-medium text-akua-ink">
                  {x}
                </span>
              ))}
            </div>

            <PurchaseBox product={product} />

            <div className="mt-6 grid grid-cols-3 divide-x divide-akua-gray-200 border-y border-akua-gray-200 py-4">
              {[
                { icon: ShieldCheck, t: "Garantie" },
                { icon: Truck, t: "Livraison possible" },
                { icon: isNew ? PackageCheck : PackageOpen, t: isNew ? "Produit neuf" : product.condition === "reconditionne" ? "Reconditionné" : "Produit venant" },
              ].map(({ icon: Icon, t }) => (
                <div key={t} className="flex flex-col items-center gap-2 px-2 text-center">
                  <Icon aria-hidden className="size-7 text-akua-ink" strokeWidth={1.4} />
                  <span className="text-[12.5px] font-medium">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description détaillée */}
        <section aria-labelledby="description" className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[12px] border border-akua-gray-200 p-6 md:p-8">
            <h2 id="description" className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">
              Description du produit
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.75] text-akua-ink/85">{product.description}</p>
            {product.includes?.length ? (
              <>
                <p className="mt-6 text-[15px] font-bold">Dans la boîte</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {product.includes.map((x) => (
                    <li key={x} className="flex items-center gap-2.5 text-[14.5px]">
                      <Check aria-hidden className="size-4 shrink-0 text-akua-blue" strokeWidth={2.25} />
                      {x}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
          <div className="rounded-[12px] bg-akua-page p-6 md:p-8">
            <p className="text-[18px] font-bold">Caractéristiques</p>
            <dl className="mt-4 divide-y divide-akua-gray-200">
              {specs.map((s) => (
                <div key={s.k} className="flex items-start justify-between gap-4 py-3 text-[14.5px]">
                  <dt className="text-akua-gray-500">{s.k}</dt>
                  <dd className="text-right font-semibold">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Infos ouvertes directement */}
        <section aria-label="Informations pratiques" className="mt-6 grid border-y border-akua-gray-200 md:grid-cols-3">
          {infos.map(({ icon: Icon, t, d }, i) => (
            <div key={t} className={`group py-6 md:px-7 md:py-8 ${i > 0 ? "border-t border-akua-gray-200 md:border-t-0 md:border-l" : "md:pl-0"}`}>
              <Icon aria-hidden className="size-8 text-akua-ink transition-[color,transform] duration-500 ease-akua group-hover:-translate-y-0.5 group-hover:-rotate-3 group-hover:text-akua-blue" strokeWidth={1.4} />
              <p className="mt-4 text-[16.5px] font-bold">{t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-akua-gray-500">{d}</p>
            </div>
          ))}
        </section>

        <div className="mt-14 md:mt-20">
          <ReviewsSection productId={product.id} productName={product.name} />
        </div>
      </div>
      {more.length > 0 && <ProductCarousel eyebrow="Dans le même esprit" title="Vous aimerez aussi" products={more} autoplay seeAll={{ href: category ? `/boutique/${category.slug}` : "/boutique", label: "Voir tous les articles" }} />}
    </>
  );
}
