import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const teachersApi = createApi("/teachers");

/* Teacher 관련 타입 정의 */
export type TeacherInfoResponse = Components["schemas"]["TeacherInfoResponse"];

const getTeacherMyInfo = () => teachersApi.get<TeacherInfoResponse>("/my-info");

export const useTeacherMyInfo = () => {
  return useQuery({
    queryKey: ["teacherMyInfo"],
    queryFn: () => getTeacherMyInfo(),
  });
};
