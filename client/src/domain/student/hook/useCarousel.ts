import { useEffect, useState, useRef, useCallback } from "react";

interface CarouselOptions<T> {
  originalListItems: T[];
  itemHeight: number;
  itemsPerPage: number;
  autoInterval?: number;
  transitionDuration?: number;
}

const useCarousel = <T>({
  originalListItems,
  itemHeight,
  itemsPerPage,
  autoInterval = 3000,
  transitionDuration = 700,
}: CarouselOptions<T>) => {
  const [index, setIndex] = useState(0);
  const [isTransition, setIsTransition] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const getCarouselListItems = () => {
    const firstItems = originalListItems.slice(0, itemsPerPage);
    const carouselListItems = [...originalListItems, ...firstItems];
    return carouselListItems;
  };

  const carouselListItems = getCarouselListItems();

  const startAutoSlide = () => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(() => {
      setIndex((prev) => {
        const nextIndex = prev + 1;
        
        // 원본 배열의 마지막에 도달했을 때
        if (nextIndex === originalListItems.length) {
          // transition과 함께 첫 번째 복제 아이템으로 이동
          setTimeout(() => {
            setIsTransition(false);
            setIndex(0); // transition 없이 처음으로 점프
            
            // 다음 프레임에서 transition 복원
            setTimeout(() => {
              setIsTransition(true);
            }, 50);
          }, transitionDuration);
        }
        
        return nextIndex;
      });
    }, autoInterval);
  };


  const stopAutoSlide = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, [startAutoSlide, stopAutoSlide]);

  const offsetY = index * itemHeight;

  return {
    carouselListItems,
    index,
    isTransition,
    offsetY,
    handleMouseEnter: stopAutoSlide,
    handleMouseLeave: startAutoSlide,
  };
};

export { useCarousel };
