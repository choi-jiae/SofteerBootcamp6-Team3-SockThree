import { Route, Routes, useLocation, Navigate } from "react-router";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper";
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseInfoCardDefault from "@/shared/components/course/detail/CourseInfoCardDefault";
import VideoPlayPage from "@/domain/instructor/page/course/VideoPlayPage";
import CourseDetailAssignmentPage from "@/domain/instructor/page/course/CourseDetailAssignmentPage";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import VideoUploadPage from "@/domain/instructor/page/course/VideoUploadPage.tsx";

const CourseDetailPage = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("/dashboard");
  const isEnrolled = true;
  return (
    <Routes>
      <Route
        element={
          <CourseDetailWrapper
            isDashboard={isDashboard}
            sidebarContent={
              isDashboard ? (
                <CourseInfoCardDefault isEnrolled={isEnrolled} />
              ) : (
                <CourseInfoCardDefault isEnrolled={isEnrolled} />
              )
            }
            isEnrolled={isEnrolled}
          />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="overview" element={<div>개요</div>} />
        <Route path="curriculum" element={<VideoUploadPage />} />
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
  );
};

export default CourseDetailPage;
