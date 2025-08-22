import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { useEffect } from "react";
import { DatePicker } from "@/shared/components/DatePicker.tsx";

const DurationStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { data, errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "DURATION");

  const setStart = (date?: Date) =>
    setPartial({ startDate: date ?? undefined });
  const setEnd = (date?: Date) => setPartial({ endDate: date ?? undefined });

  useEffect(() => {
    const patch = {
      startDate: data.startDate,
      endDate: data.endDate,
    };
    const res = tryNext(patch);
    if (!res.ok) {
      setPartial(patch);
    }
  }, [data.startDate, data.endDate]);

  const liveErrors = validateByIndex(idx);
  const startErr = globalErrors.startDate || liveErrors.startDate;
  const endErr = globalErrors.endDate || liveErrors.endDate;

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">강좌 진행 기간을 설정해주세요</p>
      <div className="flex items-start gap-2.5">
        <div className="flex flex-col gap-1">
          <DatePicker
            id="start-date"
            value={data.startDate}
            onChange={setStart}
            minDate={new Date()}
          />
        </div>
        <p className="pt-2">~</p>
        <div className="flex flex-col gap-1">
          <DatePicker
            id="end-date"
            value={data.endDate ?? undefined}
            onChange={setEnd}
            minDate={data.startDate ?? new Date()}
          />
        </div>
      </div>
      {(startErr || endErr) && (
        <p className="typo-caption text-main-500">
          시작일과 종료일을 선택하세요
        </p>
      )}
    </div>
  );
};

export default DurationStep;
