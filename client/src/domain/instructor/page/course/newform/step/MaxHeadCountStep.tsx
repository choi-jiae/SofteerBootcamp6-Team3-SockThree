import { useRef, useState } from "react";
import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import MaxHeadCountSlider from "@/shared/components/Slider.tsx";

const MaxHeadCountStep = () => {
  const INIT = 35;
  const [localCount, setLocalCount] = useState<number>(INIT);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "MAX_HEAD_COUNT");

  const debouncedSubmit = (count: number) => {
    setLocalCount(count);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const patch = { maxHeadCount: count };
      const res = tryNext(patch);
      if (!res.ok) setPartial(patch);
    }, 250);
  };

  const liveErrors = validateByIndex(idx);
  const countErr = globalErrors.maxHeadCount || liveErrors.maxHeadCount;

  return (
    <div className="flex w-full flex-col gap-[90px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">최대 몇 명까지 수강할 수 있나요?</p>

      <div className="flex flex-col gap-6">
        <div className="w-full max-w-xl space-y-4">
          <MaxHeadCountSlider value={localCount} onChange={debouncedSubmit} />
          {countErr && <p className="typo-caption text-main-500">{countErr}</p>}
        </div>
      </div>
    </div>
  );
};

export default MaxHeadCountStep;
