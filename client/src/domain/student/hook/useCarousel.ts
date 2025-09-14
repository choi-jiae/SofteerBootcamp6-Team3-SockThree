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
      setIndex((prev) => prev + 1);
    }, autoInterval);
  };


  const stopAutoSlide = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // 무한 루프 처리
  useEffect(() => {
    if (index === originalListItems.length) {
      const timer = setTimeout(() => {
        setIsTransition(false);
        setIndex(0);
        
        requestAnimationFrame(() => {
          setIsTransition(true);
        });
      }, transitionDuration);
      return () => clearTimeout(timer);
    }
  }, [index, originalListItems.length, transitionDuration]);


  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, [autoInterval]);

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
