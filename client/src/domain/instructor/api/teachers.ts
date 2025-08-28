import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const teachersApi = createApi("/teachers");

/* Teacher 관련 타입 정의 - apiTypeMapper 사용 */
export type TeacherInfoResponse = GetResponse<"/teachers/my-info">;

const getTeacherMyInfo = () => teachersApi.get<TeacherInfoResponse>("/my-info");

export const useTeacherMyInfo = () => {
  return useQuery({
    queryKey: ["teacherMyInfo"],
    queryFn: () => getTeacherMyInfo(),
  });
};
