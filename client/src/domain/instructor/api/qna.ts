import { createApi } from "@/shared/api/core/createApi.ts";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/* Endpoint 정의 */
const qnaApi = createApi("/qna");

const postAnswer = (qnaId: number, answer: string) =>
  qnaApi.put<
    Components["schemas"]["LectureQnaResponse"],
    Components["schemas"]["LectureQnaAnswerRequest"]
  >(`/${qnaId}/answer`, { answer: answer });

export const useCreateAnswer = (qnaId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (answer: string) => postAnswer(qnaId, answer),
    onSuccess: async (res) => {
      await qc.invalidateQueries({ queryKey: [res.lectureId, "qna"] });
      await qc.invalidateQueries({ queryKey: [res.lectureId, "qna", "my"] });
    },
  });
};
