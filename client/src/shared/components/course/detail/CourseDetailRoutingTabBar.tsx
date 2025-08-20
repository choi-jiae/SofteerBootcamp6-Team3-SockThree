import { Link, useLocation, useParams } from "react-router";
import { useCheckEnrollment } from "@/domain/student/api/enrollments";

interface CourseDetailTabBarProps {
  isEnrolled?: boolean;
}

const CourseDetailRoutingTabBar = ({ isEnrolled }: CourseDetailTabBarProps) => {
  const { courseId } = useParams();
  const location = useLocation();

  const { isFetching } = useCheckEnrollment(Number(courseId));

  const baseTabs = [
    { path: "/overview", label: "개요" },
    { path: "/curriculum", label: "커리큘럼" },
    { path: "/reviews", label: "리뷰" },
  ];

  const extraTabs = [
    { path: "/dashboard", label: "대시보드", gated: true },
    { path: "/assignments", label: "과제" },
    { path: "/questions", label: "질문" },
  ];

  let tabs: typeof baseTabs;

  if (isEnrolled) {
    const dashboardTab = extraTabs.find((t) => t.path === "/dashboard")!;
    const otherExtraTabs = extraTabs.filter((t) => t.path !== "/dashboard");

    const overviewTab = baseTabs.find((t) => t.path === "/overview")!;
    const otherBaseTabs = baseTabs.filter((t) => t.path !== "/overview");

    tabs = [dashboardTab, ...otherExtraTabs, ...otherBaseTabs, overviewTab];
  } else {
    tabs = [...baseTabs];
  }

  const isActiveTab = (tabPath: string) => {
    const currentPath = location.pathname;
    const baseCoursePath = `/course/${courseId}`;

    if (tabPath === "") {
      return currentPath === baseCoursePath;
    }
    return currentPath === `${baseCoursePath}${tabPath}`;
  };

  return (
    <nav className="sticky top-[5rem] z-100 w-full bg-bg py-[1rem] backdrop-blur">
      <div className="mx-auto max-w-screen-2xl border-b border-gray-300 px-4 sm:px-6 lg:px-8">
        <div role="tablist" className="flex h-16 items-end gap-8">
          {!isFetching &&
            tabs.map(({ path, label }) => (
              <Link
                key={path}
                to={`/course/${courseId}${path}`}
                className={[
                  "-mb-px inline-flex h-full items-center border-b-3 px-5 py-3 transition-colors",
                  isActiveTab(path)
                    ? "border-main-400 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-900",
                ].join(" ")}
              >
                <span className="bg-transparent pb-[0.3rem]">{label}</span>
              </Link>
            ))}
        </div>
      </div>
    </nav>
  );
};

export default CourseDetailRoutingTabBar;
