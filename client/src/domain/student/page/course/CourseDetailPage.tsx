import { useLocation, Routes, Route, Navigate } from "react-router";
import CourseInfoCardAttend from "@/shared/components/course/CourseInfoCardAttend";
import CourseDetailWrapper from "@/shared/components/course/CourseDetailWrapper";
import CourseInfoCardDefault from "@/shared/components/course/CourseInfoCardDefault";

//"/course/:courseId/*" 이내의 페이지
import CourseDetailDashboardPage from "@/domain/student/page/course/CourseDetailDashboardPage";
import CourseDetailVideoListPage from "@/domain/student/page/course/CourseDetailVideoListPage";
import VideoPlayPage from "@/shared/page/video/VideoPlayPage";

const CourseDetailPage = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes("/dashboard");
  const isEnrolled = true; //@TODO: 서버의 enrollment/check 를 통해 받아옴

  // 현재 페이지가 대시보드인지 여부에 따라 사이드바 컴포넌트를 결정
  const rightSideBarComponent = isDashboard ? (
    <CourseInfoCardAttend />
  ) : (
    <CourseInfoCardDefault isEnrolled={isEnrolled} />
  );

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
