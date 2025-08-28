import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const chaptersApi = createApi("/chapters");

/* Chapter 관련 타입 정의 - apiTypeMapper 사용 */
type ChapterResponse = GetResponse<"/chapters/{chapterId}">;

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
