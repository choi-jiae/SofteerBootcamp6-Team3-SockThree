import HomeIcon from "@/assets/icons/default/home.svg?react";
import SearchIcon from "@/assets/icons/default/search.svg?react";

import NavbarItem from "@/domain/student/component/navbar/NavbarItem";
import Navbar from "@/domain/student/component/navbar/Navbar";

import { useState } from "react";
import { useLocation } from "react-router";
import { useMyInfo } from "@/domain/student/api/students";

const StudentNavbar = () => {
  const { data: myInfoData } = useMyInfo();

  const navbarMenus = [
    { icon: HomeIcon, label: "홈", routePath: "/" },
    {
      icon: SearchIcon,
      label: "강의 검색",
      routePath: "/course/search",
    },
  ];

  const location = useLocation();
  const [selectedPath, setSelectedPath] = useState(location.pathname);

  const handleItemClick = (path: string) => {
    setSelectedPath(path);
  };



  const navbarItems = navbarMenus.map((menu) => (
    <NavbarItem
      key={menu.routePath}
      icon={menu.icon}
      label={menu.label}
      routePath={menu.routePath}
      isSelected={selectedPath === menu.routePath}
      onClick={() => handleItemClick(menu.routePath)}
    />
  ));

  const myPageItem = (
    <NavbarItem
      imgUrl={myInfoData?.imagePresignedURL}
      label="마이페이지"
      routePath="/mypage"
      isSelected={selectedPath === "/mypage"}
      onClick={() => handleItemClick("/mypage")}
    />
  );
  return <Navbar myPageItem={myPageItem}>{navbarItems}</Navbar>;
};

export default StudentNavbar;
