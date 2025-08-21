import { useEnrollmentCount } from "@/domain/student/api/enrollments";
import MyPageCard from "@/domain/student/component/mypage/MyPageCard";

import { fakerKO as faker } from "@faker-js/faker";

import { useNavigate } from "react-router";

const MyPage = () => {
  const { data: enrollmentCountData } = useEnrollmentCount();

  const userName = "쓰리";
  const enrollmentCount = enrollmentCountData?.enrollmentCount;
  // const endCourseLength = 3;
  const heartCourseLength = 2;

  const mockThumbnail = faker.image.urlPicsumPhotos({
    width: 600,
    height: 400,
    grayscale: false,
    blur: 0,
  });

  const navigate = useNavigate();

  const handleCurrentCourseClick = () => {
    navigate("/mypage/my-course");
  };

  // const handleEndCourseClick = () => {
  //   navigate("/mypage/end");
  // };

  const handleHeartCourseClick = () => {
    navigate("/mypage/heart");
  };

  const cardsData = [
    {
      title: "내 강좌 리스트",
      subTitle: `내 강좌 ${enrollmentCount}개`,
      thumbnail: mockThumbnail,
      onClick: handleCurrentCourseClick,
    },
    // {
    //   title: "수강 완료 강좌",
    //   subTitle: `수강 완료 강좌 ${endCourseLength}개`,
    //   thumbnail: mockThumbnail,
    //   onClick: handleEndCourseClick,
    // },
    {
      courseLength: 5,
      title: "찜 목록이에요",
      subTitle: `찜한 강좌 ${heartCourseLength}개`,
      thumbnail: mockThumbnail,
      onClick: handleHeartCourseClick,
    },
  ];

  return (
    <div className="flex w-full flex-col items-center gap-[2.25rem] pt-[4.9375rem] pr-[3.125rem] pb-[9.625rem] pl-[1.875rem]">
      <p className="typo-title-0 flex h-[7.125rem] w-full text-left whitespace-pre-line">
        {userName}님의 공간이에요 <br /> 어떤 정보를 확인해볼까요?
      </p>
      <hr className="flex h-[.0625rem] w-full text-gray-400" />

      <div className="flex h-[42.6875rem] w-full flex-col gap-[43px]">
        <div className="flex h-[31.25rem] w-full flex-row items-center justify-center gap-[.625rem]">
          {cardsData.map((card, index) => (
            <MyPageCard
              key={index}
              subTitle={card.subTitle}
              title={card.title}
              courseThumbnail={card.thumbnail}
              onClick={card.onClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyPage;
