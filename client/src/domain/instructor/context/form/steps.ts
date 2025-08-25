import type { StepConfig } from "@/domain/instructor/types/form.ts";
import { Validators } from "@/domain/instructor/context/form/validators";

export function makeSteps(): StepConfig[] {
  return [
    { id: "CATEGORY", title: "대분류", validate: Validators.CATEGORY },
    { id: "SUB_CATEGORY", title: "소분류", validate: Validators.SUB_CATEGORY },
    { id: "LEVEL", title: "난이도", validate: Validators.LEVEL },
    { id: "DURATION", title: "강좌 기간", validate: Validators.DURATION },
    {
      id: "MAX_HEAD_COUNT",
      title: "최대 인원",
      validate: Validators.MAX_HEAD_COUNT,
    },
    {
      id: "UPLOAD_TIMES",
      title: "업로드 일시",
      validate: Validators.UPLOAD_TIMES,
    },
    { id: "PRICE", title: "수강료", validate: Validators.PRICE },
    { id: "INFORMATION", title: "강좌 소개", validate: Validators.INFORMATION },
    { id: "IMAGE_URL", title: "썸네일 이미지", validate: Validators.IMAGE_URL },
  ];
}
