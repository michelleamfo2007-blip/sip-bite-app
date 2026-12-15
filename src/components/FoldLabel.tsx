export function FoldLabel({
  name,
  as: Tag = "p",
  compact = false,
  tight = false,
  banner = false,
  className = "text-[13px] font-medium uppercase tracking-[0.04em]",
}: {
  name: string;
  as?: "p" | "h1" | "h3";
  compact?: boolean;
  tight?: boolean;
  banner?: boolean;
  className?: string;
}) {
  const pad = banner ? "px-6 py-5" : tight ? "px-1 py-px" : compact ? "px-2 py-1" : "px-3 py-2.5";
  const tail = banner ? "h-14 w-48" : tight ? "h-2.5 w-8" : compact ? "h-4 w-14" : "h-6 w-20";
  const bottom = banner ? "pb-14" : tight ? "pb-2" : compact ? "pb-4" : "pb-7";
  const tailRight = tight ? "right-2" : "right-6";
  return (
    <div className={`relative ${bottom}`}>
      <div className={`bg-[#F6A31A] [transform:skewY(-3deg)] ${pad}`}>
        <Tag className={`text-center leading-tight text-[#1C140F] [transform:skewY(3deg)] ${className}`}>{name}</Tag>
      </div>
      <svg viewBox="0 0 88 28" className={`absolute bottom-0 ${tailRight} ${tail}`} aria-hidden="true">
        <polygon points="0,2 88,0 74,16 6,14" fill="#D4922A" />
        <polygon points="6,14 52,12 26,28" fill="#F6C453" />
      </svg>
    </div>
  );
}
