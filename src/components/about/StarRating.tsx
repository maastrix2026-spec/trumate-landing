import { Star } from "lucide-react";

type StarRatingProps = {
  /** 0 to 5, decimals allowed */
  value: number;
  size?: number;
  className?: string;
};

function Stars({ size }: { size: number }) {
  return (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          width={size}
          height={size}
          strokeWidth={0}
          className="shrink-0 fill-current"
        />
      ))}
    </>
  );
}

/** Grey stars underneath, gold stars on top clipped to the rating, so 4.7 shows 4.7 stars */
export default function StarRating({ value, size = 16, className = "" }: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, value));
  const percent = (clamped / 5) * 100;

  return (
    <span
      role="img"
      aria-label={`${clamped.toFixed(1)} out of 5 stars`}
      className={`relative inline-flex ${className}`}
    >
      <span className="flex gap-0.5 text-stone-300" aria-hidden>
        <Stars size={size} />
      </span>
      <span
        className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden text-[#D9822B]"
        style={{ width: `${percent}%` }}
        aria-hidden
      >
        <Stars size={size} />
      </span>
    </span>
  );
}
