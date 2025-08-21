import { clsx } from "clsx";
import Button from "@/shared/components/Button.tsx";
import CheckIcon from "@/assets/icons/default/check.svg?react";
import { formatDate } from "@/shared/utils/dateUtils.ts";
import { DAY_OF_WEEK } from "@/shared/contstant/dayofWeek.ts";
import type { CourseFormData, StepId } from "@/domain/instructor/types/form.ts";
import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";

const SideBar = () => {
  const { state, steps, submit, isValidByIndex, getStepStatus } = useFormStep();
  const { data } = state;

  const allValid = steps.every((_, i) => isValidByIndex(i));

  return (
    <aside className="sticky top-[8.5rem] flex h-[50rem] w-[27rem] flex-col justify-between self-start rounded-[var(--radius-20)] bg-white p-[1.7rem]">
      <div className="flex flex-col gap-[8px]">
        {steps.map((s, idx) => {
          const status = getStepStatus(idx);
          const valid = isValidByIndex(idx);
          const disabled = status === "prereq-not-met" || status === "future";
          const label = s.title;
          const summary = stepSummary(s.id, data);

          return (
            <button
              key={s.id}
              className={clsx(
                "flex w-full items-center justify-between rounded",
                disabled && "cursor-not-allowed opacity-50"
              )}
              disabled={disabled}
              title={summary}
              aria-current={status === "current" ? "step" : undefined}
            >
              <div className="flex items-center">
                <span className="flex items-center gap-2">
                  <CheckIcon
                    className={clsx(
                      "h-5 w-5",
                      valid ? "text-main-400" : "text-gray-300"
                    )}
                  />
                  <div className="typo-label-2">{label}</div>
                </span>
              </div>
              <div className="typo-body-4">
                {valid && <span>{summary}</span>}
              </div>
            </button>
          );
        })}
      </div>

      <Button
        variant="default"
        size="md"
        onClick={submit}
        className="w-full"
        disabled={!allValid}
      >
        강좌 생성하기
      </Button>
    </aside>
  );
};

export default SideBar;

const stepSummary = (stepId: StepId, d: CourseFormData): string => {
  switch (stepId) {
    case "CATEGORY":
      return d.category || "-";
    case "SUB_CATEGORY":
      return d.subCategory || "-";
    case "LEVEL":
      return d.level || "-";
    case "DURATION":
      return d.startDate && d.endDate
        ? `${formatDate(d.startDate, ".")}-${formatDate(d.endDate, ".")}`
        : "-";
    case "MAX_HEAD_COUNT":
      return d.maxHeadCount != null ? `${d.maxHeadCount}명` : "-";
    case "UPLOAD_TIMES":
      return d.uploadTimes && d.uploadTimes.length > 0
        ? d.uploadTimes
            .map(
              (item) =>
                DAY_OF_WEEK[item.dayOfWeek as keyof typeof DAY_OF_WEEK].summary
            )
            .join(", ")
        : "-";
    case "PRICE":
      return d.price != null ? `${d.price.toLocaleString()}원` : "-";
    case "INFORMATION":
      return d.name && d.introduction && d.description ? "완료" : "-";
    case "IMAGE_URL":
      return d.imageUrl ? "완료" : "-";
    default:
      return "-";
  }
};
