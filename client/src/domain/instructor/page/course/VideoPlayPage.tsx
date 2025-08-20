import VideoPlayer from "@/domain/instructor/component/video/VideoPlayer";
import VideoSidebar from "@/domain/instructor/component/video/SideMenu/SideMenu";
import { useState } from "react";
const VideoPlayPage = () => {
  const [activeVideoId, setActiveVideoId] = useState<number>();
  const videoTitle = "OT 및 준비물";
  const videoDescription =
    "이 영상에서는 골프를 시작하기 위한 준비물과 OT 내용을 소개합니다.";

  return (
    <div className="flex w-full flex-row">
      <div className="flex flex-col gap-5">
        <h1 className="typo-title-1">{videoTitle}</h1>
        <p className="typo-label-1 w-[62.5rem] text-gray-500">
          {videoDescription}
        </p>

        <VideoPlayer videoUrl="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8" />
      </div>
      <VideoSidebar
        courseTitle="골프 함께 시작해요"
        startDate={new Date("2023-10-01")}
        endDate={new Date("2023-12-31")}
        activeVideoId={activeVideoId}
        onSelectVideo={(id) => {
          setActiveVideoId(id);
        }}
      />
    </div>
  );
};

export default VideoPlayPage;
