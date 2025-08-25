import { useLocation, Routes, Route, Navigate, useParams } from "react-router";
import CourseInfoCardDashboard from "@/shared/components/course/detail/CourseInfoCardDashboard";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper";
import CourseInfoCardDefault from "@/shared/components/course/detail/CourseInfoCardDefault";

//"/course/:courseId/*" 이내의 페이지
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseDetailVideoListPage from "@/domain/student/page/course/CourseDetailVideoListPage";
import VideoPlayPage from "@/domain/student/page/course/CourseDetailVideoPlayPage";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import CourseDetailOverviewPage from "@/domain/student/page/course/CourseDetailOverviewPage.tsx";
import CourseDetailAssignmentPage from "@/domain/student/page/course/CourseDetailAssignmentPage";

const CourseDetailPage = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("/dashboard");
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  const { data } = useCheckEnrollment(Number(lectureId));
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
              isEnrolled ? (
                <Navigate to="dashboard" replace />
              ) : (
                <Navigate to="overview" replace />
              )
            }
          />
          <Route path="overview" element={<CourseDetailOverviewPage />} />
          <Route path="curriculum" element={<CourseDetailVideoListPage />} />
          <Route path="reviews" element={<CourseDetailReviewPage />} />
          <Route path="dashboard" element={<CourseDetailDashboardPage />} />
          <Route path="assignments" element={<CourseDetailAssignmentPage />} />
          <Route path="questions" element={<CourseDetailQuestionPage />} />
        </Route>
        <Route
          path="curriculum/chapter/:chapterId/video/:videoId"
          element={<VideoPlayPage />}
        />
      </Routes>
    </>
  );
};

export default CourseDetailPage;
