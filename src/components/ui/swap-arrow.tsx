import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Flèche unique qui glisse vers la droite au survol du parent marqué « group/go ». */
export function SwapArrow({ className }: { className?: string }) {
  return <ArrowRight aria-hidden className={cn("size-4 shrink-0 transition-transform duration-300 ease-akua group-hover/go:translate-x-1", className)} />;
}
