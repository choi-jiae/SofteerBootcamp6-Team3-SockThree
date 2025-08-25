import { useCreatePresignedUrl } from "@/domain/instructor/api/lectures";
import { useUploadContext } from "@/domain/instructor/context/upload/UploadContext";

interface VideoData {
  id: string;
  file: File;
  videoName: string;
  videoLength: number;
  videoTitle: string;
  videoDescription: string;
}

export const useUploadVideo = (
  selectedVideos: VideoData[],
  getVideoInfo: (id: string) => VideoData | undefined
) => {
  const createPresignedUrl = useCreatePresignedUrl();
  const {
    startUpload,
    updateStatusByLocalId,
    updateProgressByVideoId,
    updateStatusByVideoId,
    setServerVideoId,
    finishUpload,
  } = useUploadContext();

  const getPresignedUrls = async (
    lectureId: number,
    chapterId: number,
    videos: VideoData[]
  ) => {
    try {
      const presignedUrls = await Promise.all(
        videos.map(async (video) => {
          try {
            const response = await createPresignedUrl.mutateAsync({
              lectureId: lectureId,
              chapterId: chapterId,
              data: {
                title: video.videoTitle,
                description: video.videoDescription,
                duration: video.videoLength,
              },
            });

            // 서버에서 받은 video ID를 Context에 설정
            setServerVideoId(video.id, response.videoId);

            return {
              localVideoId: video.id, // 로컬에서 비디오 정보 관리하기 위한 ID
              serverVideoId: response.videoId, // 서버에서 받은 video ID
              response: response,
            };
          } catch (error) {
            console.error("Presigned URL 생성 실패:", error);
            updateStatusByLocalId(
              video.id,
              "error",
              error instanceof Error ? error.message : "알 수 없는 오류"
            );
            throw new Error(
              `${video.videoTitle}: ${error instanceof Error ? error.message : "알 수 없는 오류"}`
            );
          }
        })
      );

      return presignedUrls;
    } catch (error) {
      console.error("Presigned URL 생성 중 오류:", error);
      return null;
    }
  };

  // 파일 업로드 함수 (진행률 포함)
  const uploadFileWithProgress = async (
    presignedUrl: string,
    file: File,
    serverVideoId: number
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      // 업로드 진행률 이벤트
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          updateProgressByVideoId(serverVideoId, progress);
        }
      });

      // 완료 이벤트
      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          updateStatusByVideoId(serverVideoId, "completed");
          resolve();
        } else {
          updateStatusByVideoId(
            serverVideoId,
            "error",
            `HTTP ${xhr.status}: ${xhr.statusText}`
          );
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      });

      // 에러 이벤트
      xhr.addEventListener("error", () => {
        updateStatusByVideoId(
          serverVideoId,
          "error",
          "네트워크 오류가 발생했습니다."
        );
        reject(new Error("네트워크 오류가 발생했습니다."));
      });

      // 업로드 시작
      xhr.open("PUT", presignedUrl);
      xhr.setRequestHeader("Content-Type", file.type);
      xhr.setRequestHeader("x-amz-server-side-encryption", "AES256");
      updateStatusByVideoId(serverVideoId, "uploading");
      xhr.send(file);
    });
  };

  // 동영상 업로드
  const uploadVideosToS3 = async (chapterId: number, lectureId: number) => {
    if (selectedVideos.length === 0) return true;

    try {
      // Context에 업로드 시작 알림
      startUpload(
        selectedVideos.map((video) => ({
          localVideoId: video.id,
          videoTitle: video.videoTitle,
        }))
      );

      const presignedUrls = await getPresignedUrls(
        lectureId,
        chapterId,
        selectedVideos
      );

      if (!presignedUrls) {
        finishUpload();
        return false; // Presigned URL 생성 실패 시 종료
      }

      // 모든 비디오 S3 업로드 (순차적으로)
      for (const { localVideoId, serverVideoId, response } of presignedUrls) {
        const video = getVideoInfo(localVideoId);
        if (!video) {
          updateStatusByVideoId(
            serverVideoId,
            "error",
            "비디오 정보가 없습니다."
          );
          continue;
        }

        try {
          await uploadFileWithProgress(
            response.uploadPresignedUrl,
            video.file,
            serverVideoId // 서버 video ID 사용
          );
        } catch (error) {
          console.error(`비디오 업로드 실패 (${video.videoTitle}):`, error);
          // 개별 비디오 실패해도 다음 비디오 계속 업로드
        }
      }

      finishUpload();
      return true;
    } catch (error) {
      console.error("전체 업로드 프로세스 실패:", error);
      finishUpload();
      return false;
    }
  };
  return {
    uploadVideosToS3,
    getPresignedUrls,
  };
};
