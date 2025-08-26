import { useFormStep } from "@/domain/instructor/hook/useFormStep.ts";
import { useEffect, useRef, useState } from "react";

const ImageUploadStep = () => {
  const { state, setPartial, tryNext } = useFormStep();
  const { data } = state;

  const [imageUrl, setImageUrl] = useState<string>(data.imageUrl ?? "");
  const [previewUrl, setPreviewUrl] = useState<string>(data.imageUrl ?? "");
  const [inputValue, setInputValue] = useState<string>("");
  const objectUrlRef = useRef<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const objUrl = URL.createObjectURL(file);
    objectUrlRef.current = objUrl;

    setPreviewUrl(objUrl);
    setImageUrl(objUrl);
    setInputValue(e.target.value);
  };

  // 미리보기/선택 제거
  const removeImage = () => {
    setImageUrl("");
    setPreviewUrl("");

    setInputValue("");

    // ObjectURL 정리
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!imageUrl) {
      setPartial({ imageUrl: "" });
      return;
    }
    const patch = { imageUrl: imageUrl };
    const res = tryNext(patch);
    if (!res.ok) setPartial(patch);
  }, [imageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-[50px] rounded-[var(--radius-20)] bg-white px-[40px] py-[36px]">
      <p className="typo-title-5">강좌 대표 이미지를 업로드해주세요</p>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <label className="font-medium">파일 업로드</label>
          <input
            type="file"
            accept="image/*"
            value={inputValue}
            onChange={handleFileChange}
            className="cursor-pointer rounded-lg border border-gray-400 bg-white px-4 py-2 file:font-bold file:text-gray-700"
          />
        </div>

        {/* 미리보기 */}
        {previewUrl && (
          <div className="flex flex-col gap-2">
            <label className="font-medium">미리보기</label>
            <div className="relative h-48 w-64 overflow-hidden rounded-lg border border-gray-400">
              <img
                src={previewUrl}
                alt="미리보기"
                className="h-full w-full object-cover"
              />
              <button
                onClick={removeImage}
                className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-sm text-white hover:bg-red-600"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploadStep;
