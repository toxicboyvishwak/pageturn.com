import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "w-3.5 h-3.5",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export function StarRating({
  value,
  onChange,
  readonly = false,
  size = "md",
  showValue = false,
  className,
}: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);

  const display = hover ?? value;

  return (
    <div
      className={cn("flex items-center gap-0.5", className)}
      data-ocid="star_rating"
    >
      {([1, 2, 3, 4, 5] as const).map((starValue) => {
        const filled = display >= starValue;
        const halfFilled = !filled && display >= starValue - 0.5;

        return (
          <button
            key={starValue}
            type="button"
            disabled={readonly}
            aria-label={`Rate ${starValue} stars`}
            onClick={() => !readonly && onChange?.(starValue)}
            onMouseEnter={() => !readonly && setHover(starValue)}
            onMouseLeave={() => !readonly && setHover(null)}
            className={cn(
              "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
              readonly
                ? "cursor-default"
                : "cursor-pointer hover:scale-110 transition-transform",
            )}
          >
            <Star
              className={cn(
                SIZE_MAP[size],
                filled || halfFilled
                  ? "fill-accent text-accent"
                  : "fill-transparent text-muted-foreground/40",
              )}
            />
          </button>
        );
      })}
      {showValue && value > 0 && (
        <span className="ml-1.5 text-sm font-medium text-foreground tabular-nums">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
