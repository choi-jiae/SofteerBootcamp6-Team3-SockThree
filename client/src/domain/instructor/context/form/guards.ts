import {
  type CourseFormData,
  deps,
  type StepConfig,
} from "@/domain/instructor/types/form.ts";

export const isEmpty = (val: unknown): boolean => {
  return val === "" || val === null || typeof val === "undefined";
};

export const validateStep = (step: StepConfig, data: CourseFormData) =>
  step.validate(data);

export const isStepValid = (step: StepConfig, data: CourseFormData) =>
  !Object.values(validateStep(step, data)).some(Boolean);

export function canEnterStep(
  targetIndex: number,
  steps: StepConfig[],
  data: CourseFormData
) {
  const target = steps[targetIndex];
  const reqs = deps[target.id] ?? [];
  for (const depId of reqs) {
    const depIdx = steps.findIndex((s) => s.id === depId);
    if (depIdx === -1) continue;
    if (!isStepValid(steps[depIdx], data)) return false;
  }
  return true;
}
