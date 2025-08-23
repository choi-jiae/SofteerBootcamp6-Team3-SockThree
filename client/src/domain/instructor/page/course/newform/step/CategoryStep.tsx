import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import Chips from "@/shared/components/Chips.tsx";
import { useCategories } from "@/shared/api/category.ts";

const CategoryStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { data, errors: globalError } = state;
  const idx = steps.findIndex((s) => s.id === "CATEGORY");

  const liveErrors = validateByIndex(idx);
  const categoryError = liveErrors.category || globalError.category;

  const { data: apiData } = useCategories();

  const onChangeCategory = (selected: string) => {
    const patch = { category: selected, subCategory: "" };
    const res = tryNext(patch);
    if (!res.ok) setPartial(patch);
  };

  return (
    <div className="flex w-full flex-col gap-[30px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">어떤 강좌를 만들까요?</p>
      <div className="flex flex-wrap gap-2">
        {apiData?.categories.map((option) => (
          <Chips
            key={option.key}
            type="field"
            title={option.label}
            selected={data.category === option.key}
            onClick={() => onChangeCategory(option.key)}
          />
        ))}
      </div>
      {categoryError && (
        <p className="typo-caption text-main-500">{categoryError}</p>
      )}
    </div>
  );
};

export default CategoryStep;
