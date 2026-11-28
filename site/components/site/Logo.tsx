import { Star8 } from "@/components/ui/Zellige";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="group/logo inline-flex items-center gap-3">
      <span className="relative grid size-10 place-items-center text-gold">
        <Star8 className="absolute inset-0 size-10 transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover/logo:rotate-[135deg]" strokeWidth={2.4} />
        <span className="font-kufi text-[0.8rem] font-semibold text-ink">ش</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-kufi text-[1.35rem] font-semibold tracking-normal text-ink">البوشيخي</span>
        {!compact && <span className="mt-1 text-[0.68rem] text-ink-3">منصة الدكتور الشاهد البوشيخي</span>}
      </span>
    </span>
  );
}
