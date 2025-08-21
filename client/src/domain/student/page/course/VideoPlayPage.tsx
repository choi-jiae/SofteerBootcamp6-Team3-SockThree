import VideoPlayer from "@/domain/student/component/video/VideoPlayer";
import SideMenu from "@/domain/student/component/video/SideMenu/SideMenu";
import { useLectureCurriculum } from "@/shared/api/lectures";
import { useNumberParams } from "@/shared/hook/useNumberParams";

const VideoPlayPage = () => {
  // api 추가 시 변경
  const videoDescription = "강의에 대한 설명입니다";

  const {
    courseId: lectureId,
    chapterId,
    videoId,
  } = useNumberParams(["courseId", "chapterId", "videoId"]);
  const { data: curriculumData } = useLectureCurriculum(lectureId || 0);

  const video = curriculumData?.chapters
    .find((chapter) => chapter.chapterId === chapterId)
    ?.videos.find((video) => video.videoId === videoId);

  return (
    <div className="flex w-full flex-row">
      <div className="flex flex-col gap-5">
        <h1 className="typo-title-1">{video?.videoName}</h1>
        <p className="typo-label-1 w-[62.5rem] text-gray-500">
          {videoDescription}
        </p>

        <VideoPlayer />
      </div>
      <SideMenu />
    </div>
  );
};

export default VideoPlayPage;
