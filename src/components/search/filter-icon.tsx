import { cn } from "@/lib/utils";

/**
 * Icône « filtres » : trois réglettes dont les curseurs glissent quand on survole ou touche le bouton parent
 * (marqué « group/filter »).
 */
export function FilterIcon({ className }: { className?: string }) {
  const knob = "transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none";
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={cn("size-[18px] shrink-0", className)}>
      <path d="M4 6h16M4 12h16M4 18h16" className="opacity-45" />
      <circle cx="8" cy="6" r="2.4" fill="currentColor" className={cn(knob, "group-hover/filter:translate-x-[8px] group-active/filter:translate-x-[8px]")} />
      <circle cx="16" cy="12" r="2.4" fill="currentColor" className={cn(knob, "delay-75 group-hover/filter:-translate-x-[8px] group-active/filter:-translate-x-[8px]")} />
      <circle cx="10" cy="18" r="2.4" fill="currentColor" className={cn(knob, "delay-150 group-hover/filter:translate-x-[5px] group-active/filter:translate-x-[5px]")} />
    </svg>
  );
}
