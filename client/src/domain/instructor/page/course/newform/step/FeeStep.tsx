import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { useState } from "react";

const FeeStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { errors: globalErrors } = state;
  const idx = steps.findIndex((s) => s.id === "PRICE");

  const [priceInput, setPriceInput] = useState<string>();

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement> & { target: HTMLInputElement }
  ) => {
    // 입력값에서 숫자만 추출
    const rawValue = e.target.value.replace(/[^0-9]/g, "");
    if (!rawValue) {
      setPriceInput("");
      return;
    }

    const number = parseInt(rawValue, 10);
    setPriceInput(number.toLocaleString());
  };

  const submitFee = () => {
    const patch = {
      price: priceInput ? Number(priceInput.replace(/,/g, "")) : undefined,
    };
    const res = tryNext(patch);
    if (!res.ok) {
      setPartial(patch);
      return;
    }
  };
  const liveErrors = validateByIndex(idx);
  const priceErr = globalErrors.price || liveErrors.price;

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">강좌 가격을 설정해주세요</p>

      <div className="flex gap-2">
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={priceInput}
            onChange={onChange}
            placeholder="가격 입력 (원)"
            className="rounded-lg border border-gray-400 px-4 py-2 outline-none"
            inputMode="numeric"
          />
        </div>

        <button
          type="button"
          className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
          onClick={submitFee}
        >
          선택 완료
        </button>
      </div>

      {priceErr && <p className="typo-caption text-main-500">{priceErr}</p>}
    </div>
  );
};

export default FeeStep;
