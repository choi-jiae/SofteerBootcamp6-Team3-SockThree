import type { RefObject } from "react";
import { useEffect } from "react";

interface UseInterSectionObserverProps {
  ref: RefObject<HTMLDivElement | null>;
  onIntersect: () => void;
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
}

export const useInterSectionObserver = ({
  ref,
  onIntersect,
  threshold = 0.5,
  enabled = false,
  rootMargin = "0px 0px 0px 0px",
}: UseInterSectionObserverProps) => {
  useEffect(() => {
    if (!enabled && !ref) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          onIntersect();
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    const currentRef = ref && ref.current;

    if (!currentRef) {
      return;
    }
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      observer.unobserve(currentRef);
    };
  }, [onIntersect, enabled]);
};
