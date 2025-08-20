import Hls from "hls.js";
import { useEffect, useRef } from "react";
import {
  useStreamVideo,
  useRefreshVideoSignedCookie,
} from "@/shared/api/lectures";
import { useNumberParams } from "@/shared/hook/useNumberParams";

const VideoPlayer = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const {
    courseId: lectureId,
    chapterId,
    videoId,
  } = useNumberParams(["courseId", "chapterId", "videoId"]);

  if (!lectureId || !chapterId || !videoId) {
    return <div>Invalid video data</div>;
  }

  const streamVideo = useStreamVideo(lectureId, chapterId, videoId);

  useRefreshVideoSignedCookie(
    lectureId,
    chapterId,
    videoId,
    60000,
    streamVideo.isSuccess
  );

  useEffect(() => {
    const streamUrl = streamVideo.data?.streamUrl;
    if (streamUrl && videoRef.current && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(streamUrl);
      hls.attachMedia(videoRef.current);
    }
  }, [streamVideo.data]);

  if (streamVideo.isPending) {
    return (
      <div className="flex h-[35rem] w-[62.5rem] items-center justify-center bg-gray-100">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-500"></div>
          <span className="text-gray-600">비디오를 로딩 중...</span>
        </div>
      </div>
    );
  }

  if (streamVideo.isError) {
    return (
      <div className="flex h-[35rem] w-[62.5rem] items-center justify-center bg-black">
        <div className="text-center">
          <p className="mb-2 text-white">비디오를 불러올 수 없습니다.</p>
          <button
            onClick={() => streamVideo.refetch()}
            className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <video ref={videoRef} controls className="h-auto w-[62.5rem]" />
    </div>
  );
};

export default VideoPlayer;
