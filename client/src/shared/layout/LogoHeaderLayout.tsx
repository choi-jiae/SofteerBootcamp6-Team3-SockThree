import { Outlet } from "react-router";
import Header from "@/shared/components/Header.tsx";

const LogoHeaderLayout = () => {
  return (
    <div>
      <div className="relative flex min-h-screen w-full flex-col">
        <Header />
        <main className="mx-auto flex w-[1280px] flex-col items-center justify-center">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default LogoHeaderLayout;
