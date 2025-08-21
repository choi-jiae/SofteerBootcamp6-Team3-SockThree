import { createApi } from "@/shared/api/core/createApi";
import type { Components } from "@/shared/types/openapi-type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/shared/hook/useAuth.tsx";

/* endpoint 정의 */
const enrollmentsApi = createApi("/enrollments");

/* Enrollment 관련 타입 정의 */
type LectureEnrollmentRequest =
  Components["schemas"]["LectureEnrollmentRequest"];
type Pageable = Components["schemas"]["Pageable"];
type PageLectureEnrollmentResponse =
  Components["schemas"]["PageLectureEnrollmentResponse"];
type LectureEnrollmentResponse =
  Components["schemas"]["LectureEnrollmentResponse"];

// 내 수강 강의 목록 조회
const getEnrollments = (pageable: Pageable) =>
  enrollmentsApi.get<PageLectureEnrollmentResponse>("", { pageable });

// 강의 수강 등록
const createEnrollments = (data: LectureEnrollmentRequest) =>
  enrollmentsApi.post<LectureEnrollmentResponse, LectureEnrollmentRequest>(
    "",
    data
  );

// 강의 수강 취소
const deleteEnrollments = (lectureId: number) =>
  enrollmentsApi.del<void>(`/lecture/${lectureId}`);

// 내 수강 강의 수 조회
const getEnrollmentCount = () =>
  enrollmentsApi.get<{[key: string]: number}>("/count");

// 강의 수강 여부 확인
const checkEnrollment = ({ lectureId }: LectureEnrollmentRequest) =>
  enrollmentsApi.get<Record<string, boolean>>(`/check/${lectureId}`);

export const useEnrollments = (pagable: Pageable) => {
  return useQuery({
    queryKey: ["enrollments"],
    queryFn: () => getEnrollments(pagable),
  });
};

export const useCreateEnrollment = (data: LectureEnrollmentRequest) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createEnrollments(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["enrollment"] });
    },
  });
};

export const useDeleteEnrollments = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteEnrollments,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });
};

export const useEnrollmentCount = () => {
  return useQuery({
    queryKey: ["enrollment-count"],
    queryFn: getEnrollmentCount,
  });
};

export const useCheckEnrollment = (lectureId: number | undefined) => {
  const { userType } = useAuth();
  return useQuery({
    queryKey: ["enrollment", lectureId],
    enabled: !!lectureId,
    queryFn: async () => {
      if (!lectureId) {
        throw new Error("Lecture ID is required to check enrollment");
      }
      if (userType === "instructor") return { isEnrolled: true };
      return await checkEnrollment({ lectureId });
    },
  });
};
