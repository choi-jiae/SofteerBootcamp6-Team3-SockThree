import { createBrowserRouter } from "react-router";

/* Domain */
import * as S from "@/domain/student/page/index";
import * as I from "@/domain/instructor/page/index";

/* Layout */
import RootLayout, { rootLoader } from "@/shared/layout/RootLayout";
import StudentLayout from "@/shared/layout/StudentLayout";
import LogoHeaderLayout from "@/shared/layout/LogoHeaderLayout";

/* 권한에 따른 라우팅 (학생, 강사) */
import { RouteByRole } from "@/routes/RouteByRole";

/* Sub Routes */
import { MyPageRoutes } from "@/routes/MyPageRoutes.tsx";
import { StudentCourseRoutes } from "@/routes/StudentCourseRoutes.tsx";
import { InstructorCourseRoutes } from "@/routes/InstructorCourseRoutes.tsx";

/* Error Pages */
import Error404 from "@/shared/page/error/Error404";

/* Login Page */
import LoginPage from "@/shared/page/login/LoginPage";

import CreateCoursePage from "@/domain/instructor/page/course/newform/CreateCoursePage.tsx";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <RootLayout />,
    loader: rootLoader,
    children: [
      {
        path: "/",
        element: (
          <RouteByRole
            components={{
              student: StudentLayout,
              instructor: LogoHeaderLayout,
            }}
          />
        ),
        children: [
          {
            index: true,
            path: "/",
            element: (
              <RouteByRole
                components={{ student: S.HomePage, instructor: I.HomePage }}
              />
            ),
          },
          {
            path: "/mypage/*",
            element: <RouteByRole components={{ student: MyPageRoutes }} />,
          },
          {
            path: "course/search", // required 학생
            element: (
              <RouteByRole components={{ student: S.SearchResultPage }} />
            ),
          },
          {
            path: "course/manage", // required 강사
            element: (
              <RouteByRole components={{ instructor: I.ManageCoursePage }} />
            ),
          },
        ],
      },
      {
        path: "/course/:courseId/*",
        element: <LogoHeaderLayout />,
        children: [
          {
            path: "*",
            element: (
              <RouteByRole
                components={{
                  student: StudentCourseRoutes,
                  instructor: InstructorCourseRoutes,
                }}
              />
            ),
          },
        ],
      },
      {
        path: "/course/create",
        element: <RouteByRole components={{ instructor: CreateCoursePage }} />,
      },
      {
        path: "*", // 모든 잘못된 경로
        element: <Error404 />,
      },
    ],
  },
]);
