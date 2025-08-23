import type { LevelType } from "@/shared/contstant/levels.ts";

export type StepId =
  | "CATEGORY"
  | "SUB_CATEGORY"
  | "LEVEL"
  | "DURATION"
  | "MAX_HEAD_COUNT"
  | "UPLOAD_TIMES"
  | "PRICE"
  | "INFORMATION"
  | "IMAGE_URL";

// 의존성 정의
type Dependency = Record<StepId, StepId[]>;

export const deps: Dependency = {
  CATEGORY: [],
  SUB_CATEGORY: ["CATEGORY"],
  LEVEL: [],
  DURATION: [],
  MAX_HEAD_COUNT: [],
  UPLOAD_TIMES: [],
  PRICE: [],
  INFORMATION: [],
  IMAGE_URL: [],
};

export interface CourseFormData {
  category: string;
  subCategory: string;
  subCategoryId: number | null; // SUB_CATEGORY_ID
  level: LevelType | undefined; // LEVEL
  startDate: Date | undefined; // DURATION
  endDate: Date | undefined; // DURATION
  maxHeadCount: number | null;
  uploadTimes:
    | {
        dayOfWeek: string; // DAY_OF_WEEK
        scheduledAt: string;
      }[]
    | null;
  price: number | undefined;
  name: string; //
  introduction: string;
  description: string;
  imageUrl: string;
}

export type FormErrors = Record<string, string | undefined>;

export interface CourseFormState {
  data: CourseFormData;
  errors: FormErrors;
  activeStepIdx: number; // 0 부터 시작
}

export interface StepConfig {
  id: StepId;
  title: string;
  validate: (data: CourseFormData) => FormErrors;
}

export type CourseFormAction =
  | { type: "SET_PARTIAL"; payload: Partial<CourseFormData> }
  | { type: "SET_ERRORS"; payload: FormErrors }
  | { type: "NEXT"; lastIdx: number }
  | { type: "GOTO"; payload: number };
