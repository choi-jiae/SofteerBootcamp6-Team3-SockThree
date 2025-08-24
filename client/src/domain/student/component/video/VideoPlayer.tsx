import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import {
  useStreamVideo,
  useRefreshVideoSignedCookie,
} from "@/shared/api/lectures";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import {
  useDebouncedUpdateVideoProgress,
  useVideoProgressByVideoId,
} from "@/domain/student/api/videos";

interface VideoPlayerProps {
  backButtonRef: React.RefObject<HTMLButtonElement | null>;
  thumbnail?: string;
}
const VideoPlayer = ({ backButtonRef, thumbnail }: VideoPlayerProps) => {
  const [videoDuration, setVideoDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    courseId: lectureId,
    chapterId,
    videoId,
  } = useNumberParams(["courseId", "chapterId", "videoId"]);

  const streamVideo = useStreamVideo(lectureId!, chapterId!, videoId!);

  useRefreshVideoSignedCookie(
    lectureId!,
    chapterId!,
    videoId!,
    60000,
    streamVideo.isSuccess
  );

  const { debouncedUpdate, immediateUpdate, cleanupTimeout } =
    useDebouncedUpdateVideoProgress(1000, lectureId!, videoId!);

  const { data: videoProgress } = useVideoProgressByVideoId(videoId!);

  const savedPlayTime = videoProgress?.playedTime || 0;

  const handleStartFrom = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
    }
  };

  const isPossibleToUpdate = () => {
    if (videoRef.current?.currentTime && savedPlayTime === videoDuration)
      return false;
    else return true;
  };

  const handleTimeUpdate = () => {
    if (!isPossibleToUpdate()) return;

    debouncedUpdate({
      videoId: videoId ?? 0,
      playedTime: Math.floor(videoRef.current?.currentTime ?? 0),
    });
  };

  const handleEnded = () => {
    if (!isPossibleToUpdate()) return;

    immediateUpdate({
      videoId: videoId!,
      playedTime: Math.floor(videoRef.current?.currentTime ?? 0),
    });
  };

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

      const video = videoRef.current;

      const onParsed = () => {
        const dur = Number.isFinite(video.duration) ? video.duration : 0;
        video.currentTime = dur
          ? Math.min(savedPlayTime, dur - 0.5)
          : savedPlayTime;
      };
      hls.on(Hls.Events.MANIFEST_PARSED, onParsed);

      video.addEventListener("pause", handleTimeUpdate);
      video.addEventListener("ended", handleEnded);

      return () => {
        video.removeEventListener("pause", handleTimeUpdate);
        video.removeEventListener("ended", handleEnded);
      };
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && !isNaN(videoRef.current.duration)) {
      setVideoDuration(videoRef.current.duration);
    }
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    handleStartFrom(savedPlayTime);
    v.addEventListener("loadedmetadata", handleLoadedMetadata);
    return () => {
      v.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, []);

  useEffect(() => {
    let cleanupVideoEvents: (() => void) | undefined;

    const setupVideo = async () => {
      cleanupVideoEvents = await initializeHls();
    };

    setupVideo();

    return () => {
      if (cleanupVideoEvents) {
        cleanupVideoEvents();
      }
    };
  }, [streamVideo.data, videoDuration]);

  // 페이지 이탈 시 비디오 재생 정보 전송
  useEffect(() => {
    // 뒤로가기(브라우저 popstate) 시 handleEnded 실행
    const handlePopState = () => {
      handleEnded();
    };

    window.addEventListener("popstate", handlePopState);
    backButtonRef.current?.addEventListener("click", handleEnded);
    window.addEventListener("beforeunload", handleEnded);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      backButtonRef.current?.removeEventListener("click", handleEnded);
      window.removeEventListener("beforeunload", handleEnded);
      cleanupTimeout();
    };
  }, []);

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
    <div className="w-full">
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
