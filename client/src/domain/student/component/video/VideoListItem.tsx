import TriangleRightIcon from "@/assets/icons/default/triangle-right.svg?react";
import ClockIcon from "@/assets/icons/default/clock.svg?react";
import { formatDate, isBeforeDay } from "@/shared/utils/dateUtils";

import { tv } from "tailwind-variants";
import { formatSecondsToMMSS } from "@/shared/utils/timeUtils";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useLecture } from "@/shared/api/lectures";

export interface VideoData {
  id: number;
  videoTitle: string;
  duration: number;
  updatedDate: Date;
  releasedDate: Date;
  watchedTime?: number;
  isCompleted?: boolean;
}

interface VideoListItemProps {
  video: VideoData;
  onVideoClick: (videoId: number) => void;
}
const VideoListItem = ({ video, onVideoClick }: VideoListItemProps) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { data: checkEnrollment } = useCheckEnrollment(lectureId);
  const { data: lectureData } = useLecture(lectureId!);

  const {
    videoTitle,
    duration,
    updatedDate,
    releasedDate,
    watchedTime = 0,
    isCompleted = false,
  } = video;

  const formattedDate = formatDate(updatedDate, ".", true);

  const {
    container,
    left,
    playButton,
    playButtonIcon,
    title: titleCls,
  } = VideoListItemVariant({
    isCompleted,
  });

  if (isBeforeDay(new Date(), releasedDate)) return null;

  return (
    <div className={container()}>
      {/* 왼쪽: 재생버튼 + 제목 + 시간 */}
      <div className={left()}>
        {/* 재생 버튼 */}
        <button
          className={playButton()}
          onClick={() => onVideoClick(video.id)}
          disabled={
            !checkEnrollment?.isEnrolled || isBeforeDay(lectureData?.endDate)
          }
        >
          <TriangleRightIcon className={playButtonIcon()} />
        </button>

        {/* 순서 + 제목 + 시간 */}
        <span className={titleCls()}>{videoTitle}</span>
        <div className="flex flex-row items-center gap-[.625rem]">
          <ClockIcon className="w-[1.1356rem] text-gray-400" />
          <span className="typo-label-1 flex cursor-default items-center">
            {formatSecondsToMMSS(watchedTime, false)}/
            {formatSecondsToMMSS(duration, false)}
          </span>
        </div>
      </div>

      {/* 오른쪽: 업데이트 날짜 */}
      <span className="typo-label-1 cursor-default text-gray-700">
        업데이트 : {formattedDate}
      </span>
    </div>
  );
};

const VideoListItemVariant = tv({
  slots: {
    container:
      "flex items-center justify-between rounded-[.9375rem] border  px-[1.125rem] py-[.9375rem]",
    left: "flex w-[580px] items-center gap-[1.5625rem]",
    playButton:
      "flex h-[3.3125rem] w-[3.3125rem] cursor-pointer items-center justify-center rounded-full border  bg-white p-[.875rem] transition-colors duration-200 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-white",
    playButtonIcon: "w-[1rem] ",
    title:
      "typo-title-6 w-[18.75rem] cursor-default truncate whitespace-nowrap",
  },
  variants: {
    isCompleted: {
      true: {
        container: "border-main-400 border-2",
        playButton: "hover:bg-main-50 border-main-400 border-2",
        playButtonIcon: "text-main-400",
      },
      false: {
        container: "border-gray-400",
        playButton: "border-gray-400 hover:bg-gray-100",
        playButtonIcon: "text-gray-400",
      },
    },
  },
  defaultVariants: {
    isCompleted: false,
  },
});

export default VideoListItem;
