import { Route, Routes, useLocation, Navigate } from "react-router";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper";
import CourseDetailDashboardPage from "@/domain/instructor/page/course/CourseDetailDashboardPage";
import VideoPlayPage from "@/domain/instructor/page/course/VideoPlayPage";
import CourseDetailAssignmentPage from "@/domain/instructor/page/course/CourseDetailAssignmentPage";
import CourseDetailQuestionPage from "@/domain/student/page/course/CourseDetailQuestionPage.tsx";
import CourseDetailReviewPage from "@/domain/student/page/course/CourseDetailReviewPage.tsx";
import VideoUploadPage from "@/domain/instructor/page/course/VideoUploadPage.tsx";
import CourseDetailOverviewPage from "@/domain/student/page/course/CourseDetailOverviewPage.tsx";
import CourseInfoCardInstructor from "@/domain/instructor/component/course/CourseInfoCardInstructor.tsx";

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
            sidebarContent={<CourseInfoCardInstructor />}
            isEnrolled={isEnrolled}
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
      </Route>
      <Route
        path="curriculum/chapter/:chapterId/video/:videoId"
        element={<VideoPlayPage />}
      />
    </Routes>
  );
};

export default CourseDetailPage;
