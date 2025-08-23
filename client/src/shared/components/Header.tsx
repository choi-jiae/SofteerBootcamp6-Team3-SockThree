import Logo from "@/assets/logo/logo.svg?react";

const Header = () => {
  return (
    <header className="sticky top-0 left-[2.625rem] z-50 flex h-fit bg-bg py-[1rem] pl-[1rem]">
      <Logo className="h-[3rem] w-[6.8125rem]" />
    </header>
  );
};

export default Header;
