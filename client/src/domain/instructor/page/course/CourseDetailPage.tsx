import { Route, Routes, useLocation, Navigate } from "react-router";
import CourseDetailWrapper from "@/shared/components/course/detail/CourseDetailWrapper";
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseInfoCardDefault from "@/shared/components/course/detail/CourseInfoCardDefault";
import VideoPlayPage from "@/domain/instructor/page/course/VideoPlayPage";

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
        <Route path="curriculum" element={<div>비디오</div>} />
        <Route path="reviews" element={<div></div>} />
        <Route path="dashboard" element={<CourseDetailDashboardPage />} />
        <Route path="assignments" element={<div></div>} />
        <Route path="questions" element={<div></div>} />
      </Route>
      <Route
        path="curriculum/chapter/:chapterId/video/:videoId"
        element={<VideoPlayPage />}
      />
    </Routes>
  );
};

export default CourseDetailPage;
