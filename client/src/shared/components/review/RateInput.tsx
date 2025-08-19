import { clsx } from "clsx";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";

const RateInput = ({
  rating,
  setRating,
  disabled = false,
}: {
  rating: number;
  setRating: (value: number) => void;
  disabled?: boolean;
}) => {
  const current = rating;

  return (
    <fieldset role="radiogroup" className="mx-auto">
      <div
        data-current={current}
        aria-live="polite"
        className="flex items-center gap-[0.2rem]"
      >
        {Array.from({ length: 5 }, (_, i) => {
          const starValue = i + 1;
          const inputId = `star-${starValue}`;
          const active = starValue <= current;
          return (
            <span key={starValue} className="star">
              <input
                type="radio"
                id={inputId}
                value={starValue}
                checked={rating === starValue}
                onChange={(e) => setRating(Number(e.target.value))}
                className="sr-only"
                disabled={disabled}
              />
              <label
                htmlFor={inputId}
                aria-label={`${starValue}점`}
                data-active={active}
                className="cursor-pointer"
              >
                <StarIcon
                  className={clsx(
                    "h-[3rem] w-[3rem]",
                    active ? "text-amber-400" : "text-gray-300"
                  )}
                />
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
};

export default RateInput;
