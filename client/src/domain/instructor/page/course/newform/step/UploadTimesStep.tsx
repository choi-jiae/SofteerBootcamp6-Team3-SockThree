import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { useState } from "react";
import { DAY_OF_WEEK } from "@/shared/contstant/dayofWeek.ts";
import Chips from "@/shared/components/Chips.tsx";
import Select from "@/shared/components/Select.tsx";
import { XIcon } from "lucide-react";
import { eachMinuteOfInterval, format } from "date-fns";

const TIME_OPTIONS = eachMinuteOfInterval(
  { start: new Date(0, 0, 0, 0, 0), end: new Date(0, 0, 0, 23, 30) },
  { step: 30 }
).map((date) => {
  const hhmm = format(date, "HH:mm");
  return { value: hhmm, label: hhmm };
});
const UploadTimesStep = () => {
  const { state, steps, setPartial, validateByIndex, tryNext } = useFormStep();
  const { data, errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "UPLOAD_TIMES");

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("20:00");
  const [localTimes, setLocalTimes] = useState<
    { dayOfWeek: string; scheduledAt: string }[]
  >(data.uploadTimes ?? []);

  const handleAddTime = () => {
    if (!selectedDay || !selectedTime) return;

    const entry = { dayOfWeek: selectedDay, scheduledAt: selectedTime };

    setLocalTimes((prev) =>
      prev.some(
        (t) =>
          t.dayOfWeek === entry.dayOfWeek && t.scheduledAt === entry.scheduledAt
      )
        ? prev
        : [...prev, entry]
    );
  };

  const handleRemoveTime = (entry: {
    dayOfWeek: string;
    scheduledAt: string;
  }) => {
    setLocalTimes((prev) => {
      const next = prev.filter(
        (t) =>
          !(
            t.dayOfWeek === entry.dayOfWeek &&
            t.scheduledAt === entry.scheduledAt
          )
      );

      if (next.length === 0) {
        setPartial({ uploadTimes: undefined });
      }
      return next;
    });
  };

  const submitTimes = () => {
    const patch = { uploadTimes: localTimes };
    const res = tryNext(patch);
    if (!res.ok) {
      setPartial(patch);
    }
  };

  const liveErrors = validateByIndex(idx);
  const timesErr = globalErrors.uploadTimes || liveErrors.uploadTimes;

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">강좌 업로드는 언제 하시나요?</p>

      <div className="flex h-[53px]">
        <div className="flex gap-2">
          {Object.entries(DAY_OF_WEEK).map(([key, value]) => (
            <Chips
              type="day"
              title={value.summary}
              selected={selectedDay === key}
              onClick={() => setSelectedDay(key)}
              key={key}
            />
          ))}
        </div>

        <div className="ml-[1rem] flex items-center justify-center gap-2">
          <Select
            options={TIME_OPTIONS}
            placeholder="시간 선택"
            value={selectedTime}
            onValueChange={setSelectedTime}
            className="selected:bg-white h-[35px] border border-gray-400 bg-bg"
          />

          <button
            className="typo-label-4 h-[33px] rounded-[5px] border border-gray-400 bg-bg px-8"
            onClick={handleAddTime}
          >
            + 추가
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {localTimes.map((entry) => (
          <div
            key={`${entry.dayOfWeek}-${entry.scheduledAt}`}
            className="flex h-fit items-center gap-2 rounded-full border border-gray-400 px-2 py-[0.4rem]"
          >
            <span className="typo-label-0 text-gray-700">
              {DAY_OF_WEEK[entry.dayOfWeek as keyof typeof DAY_OF_WEEK].summary}{" "}
              {entry.scheduledAt}
            </span>
            <XIcon
              className="w-[1.1rem] cursor-pointer text-gray-500"
              onClick={() => handleRemoveTime(entry)}
            />
          </div>
        ))}
        {localTimes.length > 0 && (
          <button
            type="button"
            className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
            onClick={submitTimes}
          >
            선택 완료
          </button>
        )}
      </div>
      {timesErr && <p className="typo-caption text-main-500">{timesErr}</p>}
    </div>
  );
};

export default UploadTimesStep;
