import { createApi } from "@/shared/api/core/createApi.ts";
import type { PutResponse, PutRequest } from "@/shared/utils/apiTypeMapper.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/* Endpoint 정의 */
const qnaApi = createApi("/qna");

/* QnA 관련 타입 정의 - apiTypeMapper 사용 */
type LectureQnaAnswerRequest = PutRequest<"/qna/{qnaId}/answer">;

const postAnswer = (qnaId: number, answer: string) =>
  qnaApi.put<PutResponse<"/qna/{qnaId}/answer">, LectureQnaAnswerRequest>(
    `/${qnaId}/answer`,
    { answer: answer }
  );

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
