import StarIcon from "@/assets/icons/default/yellow-star.svg?react";

const StarRate = ({ value }: { value: number }) => {
  const v = Math.max(0, Math.min(5, value ?? 0));

  return (
    <span
      className="inline-flex items-center gap-[2px]"
      aria-label={`별점 ${v}점 (5점 만점)`}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.max(0, Math.min(100, (v - i) * 100));
        const pct = fill >= 100 ? 100 : fill <= 0 ? 0 : fill;

        return (
          <span
            key={i}
            className="relative inline-block h-[0.875rem] w-[0.875rem]"
            aria-hidden="true"
          >
            <StarIcon className="absolute inset-0 h-[0.875rem] w-[0.875rem] text-amber-400 opacity-30" />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${pct}` }}
            >
              <StarIcon className="h-[0.875rem] w-[0.875rem] text-amber-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
};
export default StarRate;
