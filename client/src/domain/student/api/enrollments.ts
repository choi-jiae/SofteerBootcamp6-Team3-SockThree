import { createApi } from "@/shared/api/core/createApi";
import type {
  GetResponse,
  PostResponse,
  PostRequest,
} from "@/shared/utils/apiTypeMapper.ts";
import type { components } from "@/shared/types/openapi/openapi";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  useQueries,
} from "@tanstack/react-query";
import { useAuth } from "@/shared/hook/useAuth.tsx";
import { getLectureCurriculum } from "@/shared/api/lectures";
import { getCurrentStudentProgressByLecture } from "@/domain/student/api/videos";

/* endpoint 정의 */
const enrollmentsApi = createApi("/enrollments");

/* Enrollment 관련 타입 정의 - apiTypeMapper 사용 */
export type LectureEnrollmentRequest = PostRequest<"/enrollments">;
export type Pageable = components["schemas"]["Pageable"];
export type PageLectureEnrollmentResponse =
  components["schemas"]["PageLectureEnrollmentResponse"];
export type LectureEnrollmentResponse = PostResponse<"/enrollments">;
export type PageLectureSimpleCardResponse = GetResponse<"/enrollments">;
export type EnrollmentCountResponse = GetResponse<"/enrollments/count">;
export type EnrollmentCheckResponse =
  GetResponse<"/enrollments/check/{lectureId}">;

export interface InfiniteEnrollmentResponse {
  pages: PageLectureEnrollmentResponse[];
  pageParams: number[];
}

// 내 수강 강의 목록 조회
const getEnrollments = (pageable: Pageable) =>
  enrollmentsApi.get<PageLectureSimpleCardResponse>("", pageable);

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
  enrollmentsApi.get<EnrollmentCountResponse>("/count");

// 강의 수강 여부 확인
export const checkEnrollment = ({ lectureId }: LectureEnrollmentRequest) =>
  enrollmentsApi.get<EnrollmentCheckResponse>(`/check/${lectureId}`);

export const useEnrollments = (pagable: Pageable) => {
  return useQuery({
    queryKey: ["enrollments", "list"],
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

// 무한 스크롤용 수강 강의 조회
export const useInfiniteEnrollments = (size = 6) => {
  const enrollmentsQuery = useInfiniteQuery({
    queryKey: ["enrollments"],
    queryFn: ({ pageParam }) =>
      getEnrollments({
        page: pageParam,
        size,
      }),
    getNextPageParam: (nextPage) => {
      if (!nextPage?.last && nextPage?.number !== undefined) {
        return nextPage.number + 1;
      }
      return undefined;
    },
    initialPageParam: 0,
  });

  // 모든 페이지에서 lectureId 추출
  const allLectureIds =
    enrollmentsQuery.data?.pages.flatMap(
      (page) => page.content?.map((lecture) => lecture.LectureId) || []
    ) || [];

  // 각 강의의 curriculum 조회
  const lectureCurriculumQueries = useQueries({
    queries: allLectureIds.map((lectureId) => ({
      queryKey: ["lecture", lectureId, "curriculum"],
      queryFn: () => getLectureCurriculum(lectureId),
      enabled: !!lectureId,
    })),
  });

  // 각 강의의 비디오 진행 상황 조회
  const videoProgressQueries = useQueries({
    queries: allLectureIds.map((lectureId) => ({
      queryKey: ["videoProgress", lectureId],
      queryFn: () => getCurrentStudentProgressByLecture(lectureId),
      enabled: !!lectureId,
    })),
  });

  return {
    enrollmentsQuery,
    lectureCurriculumQueries,
    videoProgressQueries,
    fetchNextPage: enrollmentsQuery.fetchNextPage,
    hasNextPage: enrollmentsQuery.hasNextPage,
    isFetchingNextPage: enrollmentsQuery.isFetchingNextPage,
  };
};
