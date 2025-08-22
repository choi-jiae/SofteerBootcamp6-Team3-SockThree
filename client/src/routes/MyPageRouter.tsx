import { Routes, Route } from "react-router";
// "*/mypage/*" 이내의 페이지
import MyPage from "@/domain/student/page/mypage/MyPage";
import CurrentCoursePage from "@/domain/student/page/mypage/CurrentCoursePage";
import EndCoursePage from "@/domain/student/page/mypage/EndCoursePage";
import HeartPage from "@/domain/student/page/mypage/HeartPage";

export const MyPageRouter = () => {
  return (
    <Routes>
      <Route index element={<MyPage />} />
      <Route path="current" element={<CurrentCoursePage />} />
      <Route path="end" element={<EndCoursePage />} />
      <Route path="heart" element={<HeartPage />} />
    </Routes>
  );
};
