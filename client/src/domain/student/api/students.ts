import { createApi } from "@/shared/api/core/createApi";
import type { GetResponse } from "@/shared/utils/apiTypeMapper.ts";
import { useQuery } from "@tanstack/react-query";

/* endpoint 정의 */
const studentsApi = createApi("/students");

/* Student 관련 타입 정의 - apiTypeMapper 사용 */
export type StudentInfoResponse = GetResponse<"/students/my-info">;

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
