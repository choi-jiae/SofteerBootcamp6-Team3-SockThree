import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/* endpoint 정의 */
const enrollmentsApi = createApi("/enrollments");

/* Enrollment 관련 타입 정의 */
type LectureEnrollmentRequest =
  Components["schemas"]["LectureEnrollmentRequest"];
type LectureEnrollmentResponse =
  Components["schemas"]["LectureEnrollmentResponse"];

// 내 수강 강의 목록 조회
const getEnrollments = () => enrollmentsApi.get<LectureEnrollmentResponse>();

// 강의 수강 등록
const postEnrollments = (data: LectureEnrollmentRequest) =>
  enrollmentsApi.post<LectureEnrollmentResponse, LectureEnrollmentRequest>(
    "",
    data
  );

// 강의 수강 취소
const deleteEnrollments = ({ lectureId }: LectureEnrollmentRequest) =>
  enrollmentsApi.del(`/lecture/${lectureId}`);

// 내 수강 강의 수 조회
// const getEnrollmentCount = () =>
//   enrollmentsApi.get<LectureEnrollmentResponse>("/count");

// 강의 수강 여부 확인

// const checkEnrollment = ({lectureId}:LectureEnrollmentRequest) =>
//     enrollmentsApi.get<LectureEnrollmentResponse>(`/check/${lectureId}`);

export const useGetEnrollments = () => {
  return useQuery({
    queryKey: ["enrollments"],
    queryFn: getEnrollments,
  });
};

export const usePostEnrollments = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postEnrollments,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
};

export const useDeleteEnrollments = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteEnrollments,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
};
