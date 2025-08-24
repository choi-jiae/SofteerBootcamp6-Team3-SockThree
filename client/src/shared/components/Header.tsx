import Logo from "@/assets/logo/logo.svg?react";
import { useNavigate } from "react-router";

const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 left-[2.625rem] z-50 flex h-fit bg-bg py-[2rem] pl-[3rem]">
      <Logo
        className="h-[3rem] w-[6.8125rem] cursor-pointer"
        onClick={() => navigate("/")}
      />
    </header>
  );
};

export default Header;
