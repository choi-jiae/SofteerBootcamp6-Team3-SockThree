import Hls from "hls.js";
import { useEffect, useRef } from "react";
import {
  useStreamVideo,
  useRefreshVideoSignedCookie,
} from "@/shared/api/lectures";
import { useNumberParams } from "@/shared/hook/useNumberParams";

interface VideoPlayerProps {
  thumbnail?: string;
}

const VideoPlayer = ({ thumbnail }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const {
    courseId: lectureId,
    chapterId,
    videoId,
  } = useNumberParams(["courseId", "chapterId", "videoId"]);

  const streamVideo = useStreamVideo(
    lectureId ?? 0,
    chapterId ?? 0,
    videoId ?? 0
  );

  useRefreshVideoSignedCookie(
    lectureId ?? 0,
    chapterId ?? 0,
    videoId ?? 0,
    60000,
    streamVideo.isSuccess
  );

  const validateHlsManifest = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) return false;

      const text = await response.text();

      // HLS 매니페스트 기본 구조 확인
      const isValidM3U8 =
        text.includes("#EXTM3U") || text.includes("#EXT-X-VERSION");

      return isValidM3U8;
    } catch {
      return false;
    }
  };

  const initializeHls = async () => {
    if (!videoRef.current) return;

    const streamUrl = streamVideo.data?.streamUrl;

    // 스트리밍 URL이 없거나 유효하지 않으면 초기화 중단
    if (!streamUrl || !(await validateHlsManifest(streamUrl))) {
      console.error("Invalid HLS manifest URL");
      return;
    }

    // HLS.js를 사용하여 스트리밍 설정

    if (streamUrl && videoRef.current && Hls.isSupported()) {
      const hls = new Hls({
        xhrSetup: (xhr) => {
          xhr.withCredentials = true;
        },
      });

      hls.loadSource(streamUrl);
      hls.attachMedia(videoRef.current);
    }
  };

  useEffect(() => {
    initializeHls();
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
      <video
        ref={videoRef}
        poster={thumbnail}
        controls
        className="h-auto w-[62.5rem]"
      />
    </div>
  );
};

export default VideoPlayer;
