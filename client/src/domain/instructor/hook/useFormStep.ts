import { useContext } from "react";
import { FormContext } from "@/domain/instructor/context/form/FormContext";

export const useFormStep = () => {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("useFormStep must be used within a FormProvider");
  return ctx;
};
