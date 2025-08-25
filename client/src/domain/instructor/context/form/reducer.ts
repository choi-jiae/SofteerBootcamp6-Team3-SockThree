import type {
  CourseFormAction,
  CourseFormData,
  CourseFormState,
} from "@/domain/instructor/types/form.ts";

export const initialFormData: CourseFormData = {
  category: "",
  subCategory: "",
  subCategoryId: 1, // SUB_CATEGORY_ID 서버 전달용
  level: undefined,
  startDate: undefined,
  endDate: undefined,
  maxHeadCount: null,
  uploadTimes: null,
  price: undefined,
  name: "",
  introduction: "",
  description: "",
  imageUrl: "",
};

export const initialFormState: CourseFormState = {
  activeStepIdx: 0,
  data: initialFormData,
  errors: {},
};

export function reducer(
  state: CourseFormState,
  action: CourseFormAction
): CourseFormState {
  switch (action.type) {
    case "SET_PARTIAL":
      return { ...state, data: { ...state.data, ...action.payload } };
    case "SET_ERRORS":
      return { ...state, errors: action.payload ?? {} };
    case "NEXT": {
      const next = Math.min(state.activeStepIdx + 1, action.lastIdx);
      if (next === state.activeStepIdx) return state;
      return {
        ...state,
        activeStepIdx: next,
        errors: {},
      };
    }
    case "GOTO": {
      // scroll에서 사용 예정
      return { ...state };
    }

    default:
      return state;
  }
}
