import { useCallback, useEffect, useState } from "react";

const TopButton = ({
  targetId = "search-container",
  threshold = 200,
}: {
  targetId?: string;
  threshold?: number;
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(el.scrollTop > threshold);
        ticking = false;
      });
    };

    setVisible(el.scrollTop > threshold);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [targetId, threshold]);

  const scrollToTop = useCallback(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    try {
      el.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      el.scrollTop = 0; // fallback
    }
  }, [targetId]);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="상단으로 이동"
      className="typo-title-4 fixed right-[130px] bottom-[50px] z-[60] h-[60px] w-[60px] cursor-pointer rounded-full border border-main-600 bg-gradient-main text-white shadow-main focus:outline-none"
    >
      ↑
    </button>
  );
};

export default TopButton;
