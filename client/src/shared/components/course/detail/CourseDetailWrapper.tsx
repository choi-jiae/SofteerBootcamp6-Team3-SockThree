import CourseDetailRoutingTabBar from "@/shared/components/course/detail/CourseDetailRoutingTabBar";
import CourseDetailHeader from "@/shared/components/course/detail/CourseDetailHeader";
import { Outlet } from "react-router";

interface CourseDetailWrapperProps {
  sidebarContent?: React.ReactNode;
  isDashboard?: boolean;
  isEnrolled?: boolean;
}

const CourseDetailWrapper = ({
  sidebarContent,
  isDashboard = false,
  isEnrolled,
}: CourseDetailWrapperProps) => {
  if (isDashboard) {
    return (
      <>
        <div className="flex w-full flex-row items-start justify-between gap-[1rem] pt-[1.5rem]">
          <section className="mb-[1rem] flex w-full flex-col items-start justify-start gap-[1rem]">
            <CourseDetailHeader />
          </section>
          {sidebarContent && <div>{sidebarContent}</div>}
        </div>
        <CourseDetailRoutingTabBar isEnrolled={isEnrolled} />
        <div className="mt-[1rem] w-full">
          <Outlet />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex w-full flex-row gap-[1rem] py-6">
        <section className="flex flex-1 flex-col gap-[1rem]">
          <CourseDetailHeader />
          <CourseDetailRoutingTabBar isEnrolled={isEnrolled} />
          <div className="flex-1">
            <Outlet />
          </div>
        </section>
        {sidebarContent && (
          <aside>
            <div className="sticky top-[6rem]">{sidebarContent}</div>
          </aside>
        )}
      </div>
    </>
  );
};

export default CourseDetailWrapper;
