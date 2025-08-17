import { useLocation, Routes, Route, Navigate } from "react-router";
import CourseInfoCardAttend from "@/shared/components/course/CourseInfoCardAttend";
import CourseDetailWrapper from "@/shared/components/course/CourseDetailWrapper";
import CourseInfoCardDefault from "@/shared/components/course/CourseInfoCardDefault";

//"/course/:courseId/*" 이내의 페이지
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseDetailVideoListPage from "@/domain/student/page/course/CourseDetailVideoListPage";
import VideoPlayPage from "@/shared/page/video/VideoPlayPage";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";

const CourseDetailPage = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("/dashboard");
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  const { data: isEnrolled } = useCheckEnrollment(Number(lectureId));

  return (
    <>
      {/*  탭 내부 라우팅 */}
      <Routes>
        <Route
          element={
            <CourseDetailWrapper
              isDashboard={isDashboard}
              sidebarContent={rightSideBarComponent}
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
          <Route path="overview" element={<div>개요</div>} />
          <Route path="curriculum" element={<CourseDetailVideoListPage />} />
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
    </>
  );
};

export default CourseDetailPage;
