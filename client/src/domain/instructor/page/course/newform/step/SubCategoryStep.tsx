import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import Chips from "@/shared/components/Chips.tsx";
import { useCategories } from "@/shared/api/category.ts";

const SubCategoryStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { data, errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "SUB_CATEGORY");

  const { data: apiData } = useCategories();

  const onChangeSubCategory = (selected: string, selectedId: number) => {
    const patch = { subCategory: selected, subCategoryId: selectedId };
    const res = tryNext(patch);
    if (!res.ok) setPartial(patch);
  };

  const liveErrors = validateByIndex(idx);
  const subError = globalErrors.subCategory || liveErrors.subCategory;

  return (
    <div className="flex min-h-[228px] w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">어떤 [{data.category}] 강좌를 만들까요?</p>
      <div className="flex flex-wrap gap-2">
        {apiData?.subCategories[
          data.category as keyof typeof apiData.subCategories
        ].map((option) => (
          <Chips
            key={option.id}
            type="field"
            title={option.label}
            selected={data.subCategory === option.label}
            onClick={() => onChangeSubCategory(option.label, option.id)}
          />
        ))}
      </div>
      {subError && <p className="typo-caption text-main-500">{subError}</p>}
    </div>
  );
};

export default SubCategoryStep;
