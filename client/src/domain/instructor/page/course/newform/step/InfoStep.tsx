import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { useState } from "react";

const InfoStep = () => {
  const { state, steps, setPartial, tryNext, validateByIndex } = useFormStep();
  const { data } = state;
  const idx = steps.findIndex((s) => s.id === "INFORMATION");

  // 전역값 → 로컬 초기화
  const [name, setName] = useState(data.name || "");
  const [introduction, setIntroduction] = useState(data.introduction || "");
  const [description, setDescription] = useState(data.description || "");

  const trimName = () => setName((v) => v.trim());
  const trimIntro = () => setIntroduction((v) => v.trim());
  const trimDesc = () => setDescription((v) => v.trim());

  const handleSubmit = () => {
    const patch = {
      name: name,
      introduction: introduction,
      description: description,
    };
    const res = tryNext(patch);

    if (!res.ok) {
      setPartial(patch);
    }
  };
  const liveErrors = validateByIndex(idx);
  const mergedErrors = { ...liveErrors, ...state.errors };
  // (전역을 우선으로 하려면 순서를 바꿔: { ...state.errors, ...liveErrors })

  const oneLineError =
    mergedErrors._summary ??
    (["name", "introduction", "description"] as const)
      .map((k) => mergedErrors[k])
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">강좌를 소개해주세요</p>

      <div className="flex flex-col gap-6">
        {/* 강좌명 */}
        <div className="flex flex-col gap-2">
          <label className="font-medium">강좌명</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={trimName}
            placeholder="강좌 제목을 입력해주세요"
            className="rounded-lg border border-gray-400 p-[0.5rem] py-3 outline-none"
            maxLength={50}
          />
          <span className="text-sm text-gray-500">{name.length}/50</span>
        </div>

        {/* 간단한 설명 */}
        <div className="flex flex-col gap-2">
          <label className="font-medium">간단한 설명</label>
          <input
            type="text"
            value={introduction}
            onChange={(e) => setIntroduction(e.target.value)}
            onBlur={trimIntro}
            placeholder="강좌를 한 줄로 설명해주세요"
            className="rounded-lg border border-gray-400 px-[0.5rem] py-3 outline-none"
            maxLength={100}
          />
          <span className="text-sm text-gray-500">
            {introduction.length}/100
          </span>
        </div>

        {/* 상세 설명 */}
        <div className="flex flex-col gap-2">
          <label className="font-medium">상세 설명</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={trimDesc}
            placeholder="강좌에 대한 자세한 설명을 작성해주세요"
            className="min-h-[100px] resize-none rounded-lg border border-gray-400 px-[0.5rem] py-3 outline-none"
            maxLength={500}
          />
          <span className="text-sm text-gray-500">
            {description.length}/500
          </span>
        </div>

        <button
          type="button"
          className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
          onClick={handleSubmit}
        >
          선택 완료
        </button>
      </div>

      {oneLineError && (
        <p className="typo-captin text-main-500">{oneLineError}</p>
      )}
    </div>
  );
};

export default InfoStep;
