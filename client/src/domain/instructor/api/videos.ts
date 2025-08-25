import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const videosApi = createApi("/videos");

/* Video 관련 타입 정의 */
type Pageable = Components["schemas"]["Pageable"];
type PageVideoProgressResponse =
  Components["schemas"]["PageVideoProgressResponse"];

// 특정 비디오의 모든 진행 상황 조회
const getVideoProgressByVideoId = (videoId: number, pageable: Pageable) =>
  videosApi.get<PageVideoProgressResponse>(`/${videoId}/progress`, {
    pageable,
  });

export const useVideoProgressByVideoId = (
  videoId: number,
  pageable: Pageable
) => {
  return useQuery({
    queryKey: ["videoProgress", videoId],
    queryFn: () => getVideoProgressByVideoId(videoId, pageable),
  });
};
