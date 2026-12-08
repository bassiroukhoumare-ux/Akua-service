import { Globe2, MessageCircleMore, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = { title: "Livraison et garantie", description: "Livraison et expédition possibles, frais et délai confirmés sur WhatsApp. Produits testés et garantis." };

const FAQ = [
  { q: "Comment passer commande ?", a: "Ajoutez vos produits au panier puis cliquez sur « Envoyer ma commande sur WhatsApp ». Nous confirmons la disponibilité, le prix de livraison et le paiement directement avec vous." },
  { q: "Les produits sont-ils neufs ?", a: "Selon l'article, un produit peut être neuf ou venant, dans son carton d'origine ou sans carton. Vérifiez toujours la fiche du produit : son état et son conditionnement y sont indiqués. En cas de doute, posez-nous la question sur WhatsApp." },
  { q: "Expédiez-vous dans mon pays ?", a: "L'expédition est possible. Indiquez-nous votre pays sur WhatsApp : nous voyons ensemble la solution d'envoi, les frais et le délai avant tout paiement." },
  { q: "Quels sont les délais de livraison ?", a: "Ils dépendent de la destination et de la commande. Le délai et les frais vous sont confirmés sur WhatsApp avant l'expédition." },
  { q: "Comment fonctionne la garantie ?", a: "Tous nos produits sont testés et garantis. En cas de problème, écrivez-nous sur WhatsApp avec votre référence de commande." },
  { q: "Puis-je acheter en gros ?", a: "Oui, nous proposons des tarifs dégressifs aux revendeurs, entreprises, écoles et salles de jeux. Utilisez le formulaire de la page Vente en gros." },
];

const STEPS = [
  { icon: MessageCircleMore, t: "Vous commandez", d: "Sur le site ou sur WhatsApp, en indiquant votre pays, votre ville et votre adresse." },
  { icon: Globe2, t: "Nous confirmons l'envoi", d: "Nous voyons avec vous la solution d'expédition vers votre pays, les frais et le délai, avant tout paiement." },
  { icon: Truck, t: "Vous êtes livré", d: "Livraison à l'adresse convenue, ou retrait en boutique à Lomé sur rendez-vous." },
];

export default async function DeliveryPage() {
  return (
    <div className="pb-16">
      <PageHero word="Livraison" icon={Truck} eyebrow="Livraison et garantie" title="Livraison et expédition possibles" text="Où que vous soyez, écrivez-nous : nous confirmons avec vous l'envoi vers votre pays, les frais et le délai." />
      <div className="container-akua mt-10">
        <h2 className="font-display text-[26px] font-semibold md:text-[32px]">Comment ça se passe</h2>
        {/* les trois étapes en rangée, séparées par de fines lignes (pas de cartes) */}
        <ol className="mt-6 grid border-y border-akua-gray-200 md:grid-cols-3">
          {STEPS.map((x, i) => (
            <li key={x.t} className={`group py-6 md:px-7 md:py-8 ${i > 0 ? "border-t border-akua-gray-200 md:border-t-0 md:border-l" : "md:pl-0"}`}>
              <x.icon aria-hidden className="size-8 text-akua-ink transition-[color,transform] duration-500 ease-akua group-hover:-translate-y-0.5 group-hover:-rotate-3 group-hover:text-akua-blue" strokeWidth={1.4} />
              <p className="mt-4 text-[11.5px] font-bold tracking-[0.16em] text-akua-blue uppercase">Étape {i + 1}</p>
              <p className="mt-1 text-[17px] font-bold">{x.t}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-akua-gray-500">{x.d}</p>
            </li>
          ))}
        </ol>

        <div id="garantie" className="group mt-12 flex flex-col gap-4 border-b border-akua-gray-200 pb-10 md:flex-row md:items-center md:gap-6">
          <ShieldCheck aria-hidden className="size-10 shrink-0 text-akua-ink transition-[color,transform] duration-500 ease-akua group-hover:-translate-y-0.5 group-hover:text-akua-blue" strokeWidth={1.4} />
          <div>
            <h2 className="font-display text-[24px] font-semibold md:text-[28px]">Garantie AKUA.SERVICE</h2>
            <p className="mt-2 text-[14.5px] text-akua-gray-500">Tous nos produits sont testés et garantis.</p>
          </div>
        </div>

        <div id="faq" className="mt-12 max-w-3xl">
          <h2 className="font-display text-[26px] font-semibold md:text-[32px]">Questions fréquentes</h2>
          <Accordion type="single" collapsible className="mt-4">
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger className="font-display text-[16px] font-medium">{f.q}</AccordionTrigger>
                <AccordionContent className="text-[14.5px] text-akua-gray-500">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
