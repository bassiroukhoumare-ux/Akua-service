"use client";

import { WhatsAppContactButton } from "@/components/shop/whatsapp-contact-dialog";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";

/** Desktop : logo WhatsApp officiel flottant, qui ouvre la fenêtre de contact. */
export function WhatsAppFab() {
  return (
    <WhatsAppContactButton
      aria-label="Écrire sur WhatsApp"
      className="fixed right-6 bottom-6 z-40 hidden size-14 rounded-full shadow-[0_16px_32px_-12px_rgb(37_211_102/0.8)] transition-transform duration-300 hover:scale-110 lg:block"
    >
      <WhatsAppIcon size={56} variant="color" />
    </WhatsAppContactButton>
  );
}
