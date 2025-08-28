import { useBookmarks } from "@/domain/student/api/bookmarks";
import {
  useEnrollmentCount,
  useEnrollments,
} from "@/domain/student/api/enrollments";
import { useMyInfo } from "@/domain/student/api/students";
import MyPageCard from "@/domain/student/component/mypage/MyPageCard";
import { useLecture } from "@/shared/api/lectures";

import { useNavigate } from "react-router";

const MyPage = () => {
  const { data: enrollmentCountData } = useEnrollmentCount();
  const { data: enrollmentData } = useEnrollments({ size: 1 });
  const { data: bookmarkData } = useBookmarks({ size: 1 });
  const { data: myInfoData } = useMyInfo();

  const enrollmentCount = enrollmentCountData?.enrollmentCount || 0;
  const heartCourseLength = bookmarkData?.totalElements || 0;
  const firstEnrollmentId = enrollmentData?.content?.[0]?.LectureId;
  const firstHeartCourseId = bookmarkData?.content?.[0]?.LectureId;
  const firstEnrollmentData = useLecture(firstEnrollmentId!);
  const firstHeartCourseData = useLecture(firstHeartCourseId!);
  const firstHeartCourseThumbnail = firstHeartCourseData?.data?.imageURL;
  const firstEnrollmentThumbnail = firstEnrollmentData?.data?.imageURL;

  const navigate = useNavigate();

  const handleCurrentCourseClick = () => {
    navigate("/mypage/my-course");
  };

  const handleHeartCourseClick = () => {
    navigate("/mypage/heart");
  };

  const cardsData = [
    {
      title: "내 강좌 리스트",
      subTitle: `내 강좌 ${enrollmentCount}개`,
      thumbnail: firstEnrollmentThumbnail,
      onClick: handleCurrentCourseClick,
    },
    {
      title: "찜 목록이에요",
      subTitle: `찜한 강좌 ${heartCourseLength}개`,
      thumbnail: firstHeartCourseThumbnail,
      onClick: handleHeartCourseClick,
    },
  ];

  return (
    <div className="flex w-full flex-col items-center gap-[2.25rem] pt-[4.9375rem] pr-[3.125rem] pb-[9.625rem] pl-[1.875rem]">
      <p className="typo-title-0 flex h-[7.125rem] w-full text-left whitespace-pre-line">
        {myInfoData?.name}님의 공간이에요 <br /> 강좌들을 확인해보세요!
      </p>
      <hr className="flex h-[.0625rem] w-full text-gray-400" />

      <div className="flex h-[42.6875rem] w-full flex-col gap-[43px]">
        <div className="flex h-[31.25rem] w-full flex-row items-center justify-center gap-[.625rem]">
          {cardsData.map((card, index) => (
            <MyPageCard
              key={index}
              subTitle={card.subTitle}
              title={card.title}
              isFetching={
                firstEnrollmentData?.isFetching ||
                firstHeartCourseData?.isFetching
              }
              courseThumbnail={card.thumbnail!}
              onClick={card.onClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyPage;
