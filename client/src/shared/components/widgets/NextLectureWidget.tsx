import PlayIcon from "@/assets/icons/gradient/video-play.svg?react";
import { useState } from "react";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { useNextVideoWidget } from "@/shared/api/lectures.ts";
import { useNavigate } from "react-router";

export interface NextLectureWidgetProps {
  size: "small" | "large";
}

const NextLectureWidget = ({ size = "small" }: NextLectureWidgetProps) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const navigate = useNavigate();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: lectureInfo } = useNextVideoWidget(lectureId);
  const {
    nextVideoId,
    chapterId,
    nextVideoTitle: title,
    nextVideoDescription: description,
    thumbnailUrl,
  } = lectureInfo || {};

  const onClickVideo = () => {
    navigate(
      `/course/${lectureId}/curriculum/chapter/${chapterId}/video/${nextVideoId}`
    );
  };

  if (size === "small") {
    return (
      <div className="flex h-[20.5rem] w-[20.5rem] flex-col justify-between gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
        {/* 제목 */}
        <div className="flex flex-col gap-[0.8rem]">
          <h3 className="typo-title-5 text-gray-800">다음 강의</h3>
          <p className="typo-body- line-clamp-3 text-gray-800">
            {title || "강좌 제목"}
          </p>
          <p className="typo-body-6 line-clamp-3 text-gray-600">
            {description || "강의에 대한 설명이 여기에 표시됩니다."}
          </p>
        </div>
        <VideoPreview thumbnailUrl={thumbnailUrl} onClick={onClickVideo} />
      </div>
    );
  }

  if (size === "large") {
    return (
      <div className="flex h-[20.5rem] w-[63.5rem] items-start gap-[1.25rem] rounded-[1.25rem] bg-white p-[1.5rem]">
        {/* 좌측 비디오 */}
        <div className="w-[31.1rem]">
          <VideoPreview thumbnailUrl={thumbnailUrl} onClick={onClickVideo} />
        </div>

        {/* 우측 텍스트 */}
        <div className="flex min-w-0 flex-1 flex-col gap-[1rem]">
          <h3 className="typo-title-1 text-gray-800">{title}</h3>
          <p className="typo-body-6 line-clamp-5 leading-5 whitespace-pre-line text-gray-600">
            {description}
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default NextLectureWidget;

const VideoPreview = ({
  thumbnailUrl,
  onClick,
}: {
  thumbnailUrl?: string;
  onClick?: () => void;
}) => {
  const [hovered, setHovered] = useState(false);

  const frame = "rounded-[0.625rem] bg-gradient-main p-[1px]";
  const inner = "relative w-full overflow-hidden rounded-[0.5rem] bg-white";

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative w-full ${frame}`}
    >
      <div className={`${inner}`} style={{ aspectRatio: "16 / 9" }}>
        {/* 배경: hover 시 썸네일 */}
        {hovered && thumbnailUrl ? (
          <div
            className="absolute inset-0 cursor-pointer bg-gradient-sub2"
            style={{
              backgroundImage: `url(${thumbnailUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ) : (
          <div className="absolute inset-0 cursor-pointer bg-gradient-sub2" />
        )}

        {/* 재생 아이콘 */}
        <PlayIcon className="pointer-events-none absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 opacity-90 transition-transform duration-200 group-hover:scale-130" />
      </div>
    </button>
  );
};
