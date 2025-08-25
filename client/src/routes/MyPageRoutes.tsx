import { Routes, Route } from "react-router";
// "*/mypage/*" 이내의 페이지
import MyPage from "@/domain/student/page/mypage/MyPage";
import MyCoursePage from "@/domain/student/page/mypage/MyCoursePage";
import EndCoursePage from "@/domain/student/page/mypage/EndCoursePage";
import HeartPage from "@/domain/student/page/mypage/HeartPage";

export const MyPageRoutes = () => {
  return (
    <Routes>
      <Route index element={<MyPage />} />
      <Route path="my-course" element={<MyCoursePage />} />
      <Route path="end" element={<EndCoursePage />} />
      <Route path="heart" element={<HeartPage />} />
    </Routes>
  );
};
