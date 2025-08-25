import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const chaptersApi = createApi("/chapters");

/* Chapter 관련 타입 정의 */

type ChapterResponse = Components["schemas"]["ChapterResponse"];

// 챕터 단일 조회
const getChapter = (chapterId: number) => {
  return chaptersApi.get<ChapterResponse>(`/${chapterId}`);
};

export const useChapter = (chapterId: number) => {
  return useQuery({
    queryKey: ["chapter", chapterId],
    queryFn: () => getChapter(chapterId),
    enabled: !!chapterId,
  });
};
