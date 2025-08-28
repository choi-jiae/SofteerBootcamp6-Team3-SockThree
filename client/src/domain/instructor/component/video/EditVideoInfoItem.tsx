import CircleDeleteIcon from "@/assets/icons/default/circle-delete.svg?react";

import { truncateToMaxLength } from "@/shared/utils/textUtils";

interface EditVideoInfoItemProps {
  id: string;
  videoName: string; // 기본 비디오 이름
  videoTitle: string; // 사용자가 정의한 강의 제목
  videoDescription: string; // 사용자가 정의한 강의 설명
  deleteClick: (videoName: string) => void;
  onTitleChange: (videoId: string, title: string) => void;
  onDescriptionChange: (videoId: string, description: string) => void;
  errors?: {
    title?: string;
    description?: string;
  };
}
const EditVideoInfoItem = ({
  id,
  videoName,
  videoTitle,
  videoDescription,
  deleteClick,
  onTitleChange,
  onDescriptionChange,
  errors,
}: EditVideoInfoItemProps) => {
  const videoTitleMaxLength = 30;
  const videoDescriptionMaxLength = 100;

  const handleVideoTitleChange = ({
    target,
  }: React.ChangeEvent<HTMLInputElement>) => {
    target.value = truncateToMaxLength(target.value, videoTitleMaxLength);
    onTitleChange(id, target.value);
  };

  const handleVideoDescriptionChange = ({
    target,
  }: React.ChangeEvent<HTMLTextAreaElement>) => {
    target.value = truncateToMaxLength(target.value, videoDescriptionMaxLength);
    onDescriptionChange(id, target.value);
  };

  return (
    <fieldset className="flex flex-col gap-2 rounded-[.625rem] border border-gray-400 p-3">
      <legend className="sr-only">{videoName} 동영상 정보</legend>

      <div className="flex w-fit max-w-[18.75rem] items-center gap-[.25rem] rounded-[3.125rem] border-[.125rem] border-gray-400 px-[.75rem] py-[.5rem]">
        <button
          type="button"
          className="cursor-pointer"
          onClick={() => deleteClick(id)}
          aria-label={`${videoName} 동영상 삭제`}
        >
          <CircleDeleteIcon className="w-[1.5rem]" />
        </button>
        <span className="typo-label-0 truncate">{videoName}</span>
      </div>

      <div className="relative w-full">
        <label htmlFor={`video-title-${id}`} className="sr-only">
          강좌명
        </label>
        <input
          id={`video-title-${id}`}
          name={`videoTitle-${id}`}
          type="text"
          placeholder="강좌명을 입력해주세요"
          value={videoTitle}
          onChange={handleVideoTitleChange}
          maxLength={videoTitleMaxLength}
          required
          aria-invalid={!!errors?.title}
          aria-describedby={
            errors?.title ? `video-title-error-${id}` : undefined
          }
          className={`text-body-5 w-full rounded-[.625rem] border px-[1.3125rem] py-[1.375rem] placeholder-gray-400 focus:ring-2 focus:outline-none ${
            errors?.title
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-400 focus:ring-main-500"
          }`}
        />
        <span className="text-body-5 absolute top-1/2 right-[1.4375rem] -translate-y-1/2 text-gray-400">
          {videoTitle.length}/{videoTitleMaxLength}자
        </span>
      </div>

      {errors?.title && (
        <span
          id={`video-title-error-${id}`}
          className="px-2 text-sm text-red-500"
          role="alert"
        >
          {errors.title}
        </span>
      )}

      <div className="relative w-full">
        <label htmlFor={`video-description-${id}`} className="sr-only">
          강좌 설명
        </label>
        <textarea
          id={`video-description-${id}`}
          name={`videoDescription-${id}`}
          placeholder="강좌에 대한 설명을 입력해주세요"
          rows={5}
          value={videoDescription}
          maxLength={videoDescriptionMaxLength}
          onChange={handleVideoDescriptionChange}
          required
          aria-invalid={!!errors?.description}
          aria-describedby={
            errors?.description ? `video-description-error-${id}` : undefined
          }
          className={`text-body-5 w-full resize-none rounded-[.625rem] border px-[1.3125rem] py-[1.375rem] placeholder-gray-400 focus:ring-2 focus:outline-none ${
            errors?.description
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-400 focus:ring-main-500"
          }`}
        />
      </div>

      <div className="text-body-5 flex items-center justify-between text-gray-400">
        {errors?.description && (
          <span
            id={`video-description-error-${id}`}
            className="text-sm text-red-500"
            role="alert"
          >
            {errors.description}
          </span>
        )}
        <span className="ml-auto">
          {videoDescription.length}/{videoDescriptionMaxLength}자
        </span>
      </div>
    </fieldset>
  );
};

export default EditVideoInfoItem;
