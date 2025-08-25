import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useQuery } from "@tanstack/react-query";

/* Endpoint 정의 */

const studentsApi = createApi("/students");

/* 학생 관련 타입 정의 */
type Student = Components["schemas"]["StudentInfoResponse"];

const getStudentMyInfo = () => studentsApi.get<Student>("/my-info");

/* ========================
 *       학생 API 훅 *
 * ======================== */

export const useStudentMyInfo = () => {
  return useQuery({
    queryKey: ["students", "my-info"],
    queryFn: getStudentMyInfo,
  });
};
