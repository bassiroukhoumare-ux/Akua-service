import { HeroSlider, type HeroPoster } from "@/components/home/hero-slider";
import { CategoryRail, DealsSection, HomeIntro, PlatformMarquee } from "@/components/home/sections";
import { ShopShowcase } from "@/components/home/shop-showcase";
import { getCategories, getDealsOfTheDay, getMixedPacks, getProducts, loadHome } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, products, deals, packs, home] = await Promise.all([getCategories(), getProducts(), getDealsOfTheDay(), getMixedPacks(), loadHome()]);
  // sections : affichage réglé dans l'admin
  const sec = (id: string) => home?.sections?.find((s) => s.id === id);
  const shown = (id: string) => sec(id)?.visible !== false;
  // bannière ajoutée dans l'admin : elle remplace les bannières automatiques dès qu'elle existe
  const href = (x: { linkKind: string; link: string }) => (x.linkKind === "category" ? `/boutique/${x.link}` : x.linkKind === "product" ? `/produit/${x.link}` : x.linkKind === "none" ? null : x.link || null);
  const banners = (["hero1"] as const)
    .map((k) => home?.slides?.[k]?.[0])
    .filter((x): x is NonNullable<typeof x> => !!x && x.active && !!x.image)
    .map((x) => ({ id: x.id, src: x.image, alt: x.alt, href: href(x), media: x.media ?? ("image" as const) }));
  // affiches de la boutique intégrées aux bannières défilantes : accueil en premier, packs à la fin
  const posters: HeroPoster[] = [
    { key: "accueil", src: "/banners/accueil.webp", alt: "AKUA.SERVICE – La technologie à votre service. Votre partenaire en équipements informatiques, électroniques et gaming au Togo.", href: "/boutique", fit: "cover" },
    ...(shown("packs") && packs.length ? [{ key: "packs", src: "/banners/packs-prets-a-lemploi.webp", alt: "Packs prêts à l'emploi : gaming, études ou bureau. L'appareil et ses accessoires, testés et garantis.", href: "/packs", fit: "contain" as const }] : []),
  ];
  // produits déjà montrés dans la promotion exclusive : pas répétés dans l'aperçu de la boutique
  const dealIds = shown("deals") ? deals.filter((p) => p.compareAtPrice && p.published !== false).slice(0, 4).map((p) => p.id) : [];
  return (
    <>
      {/* bannières défilantes, présentation de la boutique, catégories, promotion exclusive, produits par univers, marques */}
      <HeroSlider deals={deals} month={new Date().getUTCMonth()} banners={banners} posters={posters} />
      <HomeIntro />
      <CategoryRail categories={categories} products={products} />
      {shown("deals") && <DealsSection deals={deals} config={home?.deals ?? null} />}
      {shown("catalogue") && <ShopShowcase categories={categories} products={products} exclude={dealIds} />}
      {shown("platforms") && <PlatformMarquee />}
    </>
  );
}
