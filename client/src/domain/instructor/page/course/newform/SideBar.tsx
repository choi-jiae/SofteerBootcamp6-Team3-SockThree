import { clsx } from "clsx";
import Button from "@/shared/components/Button.tsx";
import CheckIcon from "@/assets/icons/default/check.svg?react";
import { formatDate } from "@/shared/utils/dateUtils.ts";
import { DAY_OF_WEEK } from "@/shared/contstant/dayofWeek.ts";
import type { CourseFormData, StepId } from "@/domain/instructor/types/form.ts";
import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import {
  type LectureCreateRequest,
  useCreateLecture,
} from "@/domain/instructor/api/lectures.ts";
import { format } from "date-fns";
import { getLevelValue } from "@/shared/utils/mapperEnum.ts";
import { useNavigate } from "react-router";

const SideBar = () => {
  const navigate = useNavigate();
  const { state, steps, isValidByIndex, getStepStatus } = useFormStep();
  const { data } = state;

  const { mutateAsync } = useCreateLecture();
  const allValid = steps.every((_, i) => isValidByIndex(i));

  const handleSubmit = async () => {
    const d = state.data as CourseFormData;

    const request: LectureCreateRequest = {
      subCategoryId: d.subCategoryId!,
      level: d.level as LectureCreateRequest["level"],
      startDate: format(d.startDate!, "yyyy-MM-dd"),
      endDate: format(d.endDate!, "yyyy-MM-dd"),
      maxStudent: d.maxHeadCount!,
      fee: d.price!,
      name: d.name.trim(),
      instruction: d.introduction.trim(),
      description: d.description.trim(),
      uploadTimeList: d.uploadTimes as LectureCreateRequest["uploadTimeList"],
    };

    // 3) 파일 (File이 state에 있으면 그대로, 아니면 imageUrl → fetch 변환)
    let file: File | undefined;
    if ((state as any).imageFile instanceof File) {
      file = (state as any).imageFile;
    } else if (d.imageUrl) {
      try {
        const res = await fetch(d.imageUrl);
        const blob = await res.blob();
        file = new File([blob], "lecture-image.png", { type: blob.type });
      } catch {
        file = undefined;
      }
    }

    const res = await mutateAsync({ request, file });
    alert("강좌가 생성되었습니다. 생성된 강좌 홈으로 이동합니다.");
    navigate(`/course/${res.id}`);
  };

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
              <div className="typo-body-4 flex max-w-[170px] truncate">
                {valid && <p>{summary}</p>}
              </div>
            </button>
          );
        })}
      </div>

      <Button
        variant="default"
        size="md"
        onClick={handleSubmit}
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
      return getLevelValue(d.level).title || "-";
    case "DURATION":
      return d.startDate && d.endDate
        ? `${formatDate(d.startDate, ".")}-${formatDate(d.endDate, ".")}`
        : "-";
    case "MAX_HEAD_COUNT":
      return d.maxHeadCount != null ? `${d.maxHeadCount}명` : "-";
    case "UPLOAD_TIMES": {
      if (!d.uploadTimes || d.uploadTimes.length === 0) return "-";
      const ORDER = Object.keys(DAY_OF_WEEK);
      return d.uploadTimes
        .slice()
        .sort((a, b) => ORDER.indexOf(a.dayOfWeek) - ORDER.indexOf(b.dayOfWeek))
        .map(
          (item) =>
            DAY_OF_WEEK[item.dayOfWeek as keyof typeof DAY_OF_WEEK].summary
        )
        .join(", ");
    }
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
