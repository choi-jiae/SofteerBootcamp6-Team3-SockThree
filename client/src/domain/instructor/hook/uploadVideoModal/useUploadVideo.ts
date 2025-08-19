import { useCreatePresignedUrl } from "@/domain/instructor/api/lectures";
import { uploadVideoToS3 } from "@/domain/instructor/api/presignedUrl";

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

            return {
              localVideoId: video.id, // 로컬에서 비디오 정보 관리하기 위한 ID
              response: response,
            };
          } catch (error) {
            console.error("Presigned URL 생성 실패:", error);
            throw new Error(
              `${video.videoTitle}: ${error instanceof Error ? error.message : "알 수 없는 오류"}`
            );
            // 개별 비디오 실패 시 전체 작업 중단
          }
        })
      );

      return presignedUrls;
    } catch (error) {
      console.error("Presigned URL 생성 중 오류:", error);
      alert("비디오 업로드에 실패했습니다.");
      return null;
    }
  };

  // 동영상 업로드
  const uploadVideosToS3 = async (chapterId: number, lectureId: number) => {
    if (selectedVideos.length !== 0) {
      const presignedUrls = await getPresignedUrls(
        lectureId,
        chapterId,
        selectedVideos
      );

      if (!presignedUrls) {
        return false; // Presigned URL 생성 실패 시 종료
      }

      // 모든 비디오 S3 업로드
      await Promise.all(
        presignedUrls.map(async ({ localVideoId, response }) => {
          const video = getVideoInfo(localVideoId);
          if (!video) {
            throw new Error(`비디오 정보가 없습니다: ${localVideoId}`);
          }
          await uploadVideoToS3(response.uploadPresignedUrl, video.file);
        })
      );
    }
  };
  return {
    uploadVideosToS3,
    getPresignedUrls,
  };
};
