import { cn } from "~/lib/cn";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <span className={cn("grid h-8 w-8 place-items-center rounded-lg bg-brand-600 font-bold text-on-brand", className)}>
        M
      </span>
    );
  }

  return (
    <span dir="ltr" className={cn("inline-block font-[Inter,sans-serif] text-[22px] font-extrabold tracking-tight text-ink", className)}>
      More<span className="text-brand-500">IELTS</span>
    </span>
  );
}
