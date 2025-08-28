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
        <HeaderContainer sidebarContent={sidebarContent}></HeaderContainer>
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
        <section className="flex flex-1 flex-col">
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

const HeaderContainer = ({
  sidebarContent,
}: {
  sidebarContent?: React.ReactNode;
}) => {
  return (
    <div className="flex w-full flex-row items-start justify-between gap-[1rem] pt-[1.5rem]">
      <CourseDetailHeader />
      {sidebarContent && <div>{sidebarContent}</div>}
    </div>
  );
};
