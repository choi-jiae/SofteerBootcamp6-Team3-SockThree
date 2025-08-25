import { useLocation, Routes, Route, Navigate } from "react-router";
import CourseInfoCardDashboard from "@/shared/components/course/detail/CourseInfoCardDashboard";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper";
import CourseInfoCardDefault from "@/shared/components/course/detail/CourseInfoCardDefault";

//"/course/:courseId/*" 이내의 페이지
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseDetailVideoListPage from "@/domain/student/page/course/CourseDetailVideoListPage";
import VideoPlayPage from "@/domain/student/page/course/VideoPlayPage";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import CourseDetailOverviewPage from "@/domain/student/page/course/CourseDetailOverviewPage.tsx";
import CourseDetailAssignmentPage from "@/domain/student/page/course/CourseDetailAssignmentPage";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { RouteByAccess } from "@/routes/RouteByAccess.tsx";
import Error404 from "@/shared/page/error/Error404.tsx";

const CourseDetailPage = () => {
  const location = useLocation();
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const isDashboard = location.pathname.includes("/dashboard");

  const { data } = useCheckEnrollment(lectureId);
  const { isEnrolled } = data || { isEnrolled: false };

  return (
    <>
      {/*  탭 내부 라우팅 */}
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
    </>
  );
};
export default CourseDetailPage;
