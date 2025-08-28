import { Outlet } from "react-router";
import Header from "@/shared/components/Header.tsx";
import Footer from "@/shared/components/Footer.tsx";

const LogoHeaderLayout = () => {
  return (
    <div>
      <div className="relative flex min-h-screen w-full flex-col">
        <Header />
        <main className="mx-auto flex w-[1280px] flex-col items-center justify-center">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default LogoHeaderLayout;
