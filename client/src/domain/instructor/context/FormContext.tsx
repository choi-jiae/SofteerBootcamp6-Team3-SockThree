import { createContext, useCallback, useMemo, useReducer } from "react";
import type {
  CourseFormData,
  CourseFormState,
  FormErrors,
  StepConfig,
} from "@/domain/instructor/types/form.ts";
import {
  initialFormState,
  reducer,
} from "@/domain/instructor/context/reducer.ts";
import {
  canEnterStep,
  validateStep,
} from "@/domain/instructor/context/guards.ts";
import { makeSteps } from "@/domain/instructor/context/steps.ts";

export type StepStatus =
  | "valid"
  | "invalid"
  | "prereq-not-met"
  | "current"
  | "future";

type FormContextValue = {
  state: CourseFormState;
  steps: StepConfig[];
  setPartial: (data: Partial<CourseFormData>) => void;
  tryNext: (
    patch?: Partial<CourseFormData>
  ) => { ok: true; from: number } | { ok: false; errors: FormErrors };
  submit: () => void;

  // for sidebar
  validateByIndex: (idx: number) => FormErrors;
  isValidByIndex: (idx: number) => boolean;
  getStepStatus: (idx: number) => StepStatus;
  getAllStepStatuses: () => StepStatus[];
};

export const FormContext = createContext<FormContextValue | null>(null);

export const FormProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialFormState);
  const steps = useMemo(() => makeSteps(), []);

  const setPartial = (data: Partial<CourseFormData>) =>
    dispatch({ type: "SET_PARTIAL", payload: data });

  const tryNext = (patch?: Partial<CourseFormData>) => {
    const from = state.activeStepIdx;
    const step = steps[from];
    const patchData = patch ? { ...state.data, ...patch } : state.data;

    const errors = validateStep(step, patchData);
    if (Object.values(errors).some(Boolean)) {
      dispatch({ type: "SET_ERRORS", payload: errors });
      return { ok: false as const, errors };
    }
    if (patch) dispatch({ type: "SET_PARTIAL", payload: patchData });
    const lastIdx = steps.length;
    dispatch({ type: "NEXT", lastIdx });
    return { ok: true as const, from };
  };

  const submit = () => {
    const last = steps[steps.length - 1];
    const errors = validateStep(last, state.data);
    if (Object.values(errors).some(Boolean)) {
      dispatch({ type: "SET_ERRORS", payload: errors });
      return;
    }
  };

  // 유효성 검사 함수
  const validateByIndex = useCallback(
    (idx: number): FormErrors => {
      const step = steps[idx];
      return step ? validateStep(step, state.data) : {};
    },
    [steps, state.data]
  );

  const isValidByIndex = useCallback(
    (idx: number): boolean => {
      const errs = validateByIndex(idx);
      return Object.values(errs).every((v) => !v);
    },
    [validateByIndex]
  );

  const getStepStatus = useCallback(
    (idx: number): StepStatus => {
      if (idx === state.activeStepIdx) return "current";
      // 선행조건 충족 여부 (의존성)
      const canEnter = canEnterStep(idx, steps, state.data);
      if (!canEnter) return "prereq-not-met";

      // 이미 입력된 값 기준으로 유효/무효
      const valid = isValidByIndex(idx);
      if (idx < state.activeStepIdx) return valid ? "valid" : "invalid";
      // 아직 도달 전
      return "future";
    },
    [state.activeStepIdx, steps, state.data, isValidByIndex]
  );

  const getAllStepStatuses = useCallback((): StepStatus[] => {
    return steps.map((_, i) => getStepStatus(i));
  }, [steps, getStepStatus]);

  return (
    <FormContext.Provider
      value={{
        state,
        steps,
        setPartial,
        tryNext,
        submit,
        validateByIndex,
        isValidByIndex,
        getStepStatus,
        getAllStepStatuses,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};
