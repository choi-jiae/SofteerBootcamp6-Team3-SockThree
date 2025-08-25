import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const studentsApi = createApi("/students");

/* Student 관련 타입 정의 */
export type StudentInfoResponse = Components["schemas"]["StudentInfoResponse"];

// 내 정보 조회
const getMyInfo = () => {
  return studentsApi.get<StudentInfoResponse>("/my-info");
};

export const useMyInfo = () => {
  return useQuery({
    queryKey: ["myInfo"],
    queryFn: () => getMyInfo(),
  });
};
