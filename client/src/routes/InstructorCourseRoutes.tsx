import { useCheckOwner } from "@/domain/instructor/api/lectures.ts";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { RouteByAccess } from "@/routes/RouteByAccess.tsx";
import { Navigate, Route, Routes, useLocation } from "react-router";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper.tsx";
import CourseInfoCardInstructor from "@/domain/instructor/component/course/CourseInfoCardInstructor.tsx";
import CourseDetailOverviewPage from "@/domain/student/page/course/CourseDetailOverviewPage.tsx";
import VideoUploadPage from "@/domain/instructor/page/course/VideoUploadPage.tsx";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import CourseDetailDashboardPage from "@/domain/instructor/page/course/CourseDetailDashboardPage.tsx";
import CourseDetailAssignmentPage from "@/domain/instructor/page/course/CourseDetailAssignmentPage.tsx";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import VideoPlayPage from "@/domain/instructor/page/course/VideoPlayPage.tsx";
import Error404 from "@/shared/page/error/Error404.tsx";
import Error403 from "@/shared/page/error/Error403.tsx";

export const InstructorCourseRoutes = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) throw new Error("lectureId is required");

  const { data, isPending } = useCheckOwner(lectureId);
  if (isPending) return null;
  const isOwner = data?.isLectureTeacher || false;
  return (
    <RouteByAccess
      isAllowed={isOwner}
      components={{
        allowed: InstructorAuthedRoutes, // 하단 컴포넌트
        notAllowed: Error403,
      }}
    />
  );
};

const InstructorAuthedRoutes = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("/dashboard");

  return (
    <Routes>
      <Route
        element={
          <CourseDetailWrapper
            isDashboard={isDashboard}
            sidebarContent={<CourseInfoCardInstructor />}
            isEnrolled={true}
          />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="overview" element={<CourseDetailOverviewPage />} />
        <Route path="curriculum" element={<VideoUploadPage />} />
        <Route path="reviews" element={<CourseDetailReviewPage />} />
        <Route path="dashboard" element={<CourseDetailDashboardPage />} />
        <Route path="assignments" element={<CourseDetailAssignmentPage />} />
        <Route path="questions" element={<CourseDetailQuestionPage />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route
        path="curriculum/chapter/:chapterId/video/:videoId"
        element={<VideoPlayPage />}
      />
      <Route path="*" element={<Error404 />} />
    </Routes>
  );
};
