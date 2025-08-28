import VideoPlayer from "@/domain/student/component/video/VideoPlayer";
import SideMenu from "@/domain/student/component/video/SideMenu/SideMenu";
import { useLectureCurriculum } from "@/shared/api/lectures";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useNavigate } from "react-router";
import ArrowLeft from "@/assets/icons/default/arrow-left.svg?react";
import { useEffect, useRef } from "react";

const VideoPlayPage = () => {
  const {
    courseId: lectureId,
    chapterId,
    videoId,
  } = useNumberParams(["courseId", "chapterId", "videoId"]);
  const navigate = useNavigate();
  const backButtonRef = useRef<HTMLButtonElement | null>(null);

  const { data: curriculumData } = useLectureCurriculum(lectureId!);

  const video = curriculumData?.chapters
    .find((chapter) => chapter.chapterId === chapterId)
    ?.videos.find((video) => video.videoId === videoId);

  const handleBack = () => {
    navigate(`/course/${lectureId}/curriculum`);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  return (
    <div className="flex w-full flex-row">
      <div className="flex flex-col gap-5">
        <div className="flex h-[2.8125rem] flex-row items-center justify-start gap-3">
          <button
            ref={backButtonRef}
            className="cursor-pointer"
            onClick={handleBack}
          >
            <ArrowLeft className="w-[1.875rem]" />
          </button>
          <h1 className="typo-title-1">{video?.videoName}</h1>
        </div>
        <p className="typo-label-1 w-[62.5rem] text-gray-500">
          {video?.videoDescription}
        </p>

        <VideoPlayer
          backButtonRef={backButtonRef}
          thumbnail={video?.thumbnailUrl}
        />
      </div>
      <SideMenu />
    </div>
  );
};

export default VideoPlayPage;
