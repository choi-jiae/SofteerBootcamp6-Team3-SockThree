import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { LEVEL, type LevelType } from "@/shared/contstant/levels.ts";
import Chips from "@/shared/components/Chips.tsx";

const LevelStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { data, errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "LEVEL");

  const onChangeLevel = (key: LevelType) => {
    const patch = { level: key };
    const res = tryNext(patch);
    if (!res.ok) {
      setPartial(patch);
    }
  };

  const liveErrors = validateByIndex(idx);
  const levelError = globalErrors.level || liveErrors.level;

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">
        [{data.subCategory}] 강좌의 난이도를 선택해주세요
      </p>

      <div className="flex flex-wrap gap-[0.5rem]">
        {Object.entries(LEVEL).map(([key, value]) => (
          <Chips
            key={key}
            type="level"
            title={value.title}
            description={value.description}
            selected={data.level === (key as LevelType)}
            onClick={() => onChangeLevel(key as LevelType)}
          />
        ))}
      </div>
      {levelError && <p className="typo-caption text-main-600">{levelError}</p>}
    </div>
  );
};

export default LevelStep;
