import { Navigate, Route, Routes, useLocation } from "react-router";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper.tsx";
import CourseInfoCardDashboard from "@/shared/components/course/detail/CourseInfoCardDashboard.tsx";
import CourseInfoCardDefault from "@/shared/components/course/detail/CourseInfoCardDefault";
import { RouteByAccess } from "@/routes/RouteByAccess.tsx";
import CourseDetailOverviewPage from "@/domain/student/page/course/CourseDetailOverviewPage.tsx";
import CourseDetailVideoListPage from "@/domain/student/page/course/CourseDetailVideoListPage.tsx";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage.tsx";
import CourseDetailAssignmentPage from "@/domain/student/page/course/CourseDetailAssignmentPage.tsx";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import Error404 from "@/shared/page/error/Error404.tsx";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { useCheckEnrollment } from "@/domain/student/api/enrollments.ts";
import VideoPlayPage from "@/domain/student/page/course/CourseDetailVideoPlayPage.tsx";

export const StudentCourseRoutes = () => {
  const location = useLocation();
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const isDashboard = location.pathname.includes("/dashboard");

  const { data, isPending } = useCheckEnrollment(lectureId);
  const { isEnrolled } = data || { isEnrolled: false };
  if (isPending) return null;
  return (
    <Routes>
      <Route
        element={
          <CourseDetailWrapper
            isDashboard={isDashboard}
            sidebarContent={
              isDashboard ? (
                <CourseInfoCardDashboard />
              ) : (
                <CourseInfoCardDefault isEnrolled={isEnrolled} />
              )
            }
            isEnrolled={isEnrolled}
          />
        }
      >
        <Route
          index
          element={
            <RouteByAccess
              isAllowed={isEnrolled}
              components={{
                allowed: () => <Navigate to="dashboard" replace />,
                notAllowed: () => <Navigate to="overview" replace />,
              }}
            />
          }
        />

        <Route path="overview" element={<CourseDetailOverviewPage />} />
        <Route path="curriculum" element={<CourseDetailVideoListPage />} />
        <Route path="reviews" element={<CourseDetailReviewPage />} />

        <Route
          path="dashboard"
          element={
            <RouteByAccess
              isAllowed={isEnrolled}
              components={{
                allowed: CourseDetailDashboardPage,
              }}
              redirectTo={`/course/${lectureId}/overview`}
            />
          }
        />
        <Route
          path="assignments"
          element={
            <RouteByAccess
              isAllowed={isEnrolled}
              components={{
                allowed: CourseDetailAssignmentPage,
              }}
              redirectTo={`/course/${lectureId}/overview`}
            />
          }
        />
        <Route
          path="questions"
          element={
            <RouteByAccess
              isAllowed={isEnrolled}
              components={{
                allowed: CourseDetailQuestionPage,
              }}
              redirectTo={`/course/${lectureId}/overview`}
            />
          }
        />
      </Route>
      <Route
        path="curriculum/chapter/:chapterId/video/:videoId"
        element={
          <RouteByAccess
            isAllowed={isEnrolled}
            components={{
              allowed: VideoPlayPage,
            }}
            redirectTo={`/course/${lectureId}/overview`}
          />
        }
      />
      <Route path="*" element={<Error404 />} />
    </Routes>
  );
};
