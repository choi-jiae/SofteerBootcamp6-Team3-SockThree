import Chips from "@/shared/components/Chips";
import ProgressBar from "@/shared/components/ProgressBar";
import RoundTooltip from "@/shared/components/RoundTooltip";

import HeartIcon from "@/assets/icons/default/heart.svg?react";
import PersonIcon from "@/assets/icons/default/person.svg?react";
import type { LectureBannerResponse } from "@/shared/api/lectures";
import CircleButton from "@/shared/components/CircleButton";

import {
  useAddBookmark,
  useCheckBookmark,
  useRemoveBookmark,
} from "@/domain/student/api/bookmarks";

import { useAuth } from "@/shared/hook/useAuth";

interface CourseInfoCardProps {
  bannerInfo?: LectureBannerResponse;
}

const Banner = ({ bannerInfo }: CourseInfoCardProps) => {
  return (
    <div className="rounded-[1.25rem]n relative h-[21.3125rem] w-full bg-cover bg-center">
      <>
        <img
          src={bannerInfo?.presignedImageURL}
          alt="배너 이미지"
          className="absolute inset-0 h-full w-full rounded-[1.25rem] object-cover"
        />
        <div className="absolute inset-0 rounded-[1.25rem] bg-black/50" />
      </>
      <div className="absolute inset-0 z-10 flex h-full flex-col justify-between overflow-hidden rounded-[1.25rem] px-[1.5625rem] py-[1.25rem] text-white">
        {bannerInfo && <BannerTopContainer {...bannerInfo} />}
        {bannerInfo && <BannerBottomContainer {...bannerInfo} />}
      </div>
    </div>
  );
};

const BannerTopContainer = ({
  lectureId,
  bookMarkCount,
  mainCategoryName,
  subCategoryName,
}: Partial<LectureBannerResponse>) => {
  const tags = [mainCategoryName, subCategoryName];
  const { userType } = useAuth();
  const { data: isBookmarked } = useCheckBookmark(lectureId!, userType);
  const removeBookmark = useRemoveBookmark(lectureId!);
  const addBookmark = useAddBookmark(lectureId!);

  const handleFavorite = (lectureId: number) => {
    if (isBookmarked) {
      removeBookmark.mutate();
    } else {
      addBookmark.mutate({
        lectureId,
      });
    }
  };

  return (
    <div className="flex w-full justify-between">
      <div className="flex flex-row items-center gap-[0.6rem]">
        {userType === "student" ? (
          <CircleButton
            variant="ghost"
            onClick={() => handleFavorite(lectureId ?? 0)}
            icon={
              isBookmarked ? (
                <HeartIcon className="w-[1.75rem] text-main-500" />
              ) : (
                <HeartIcon className="w-[1.75rem] text-white/50" />
              )
            }
          />
        ) : (
          <HeartIcon className="w-[1.75rem] text-main-500" />
        )}
        <span className="typo-label-1 text-main-500">{bookMarkCount}</span>
      </div>
      <div className="flex items-center gap-[1.06rem]">
        {tags?.map((tag, index) => (
          <Chips
            key={index}
            type="field"
            title={tag ?? ""}
            interactive={false}
          />
        ))}
      </div>
    </div>
  );
};

const BannerBottomContainer = ({
  maxStudentCount,
  enrolledStudentCount,
  name: title,
}: LectureBannerResponse) => {
  return (
    <div className="flex w-full flex-row items-center justify-between gap-2">
      <div className="flex flex-1/2 flex-col gap-[.5rem]">
        {/*<p className="typo-label-1 truncate text-white/60">{description}</p>*/}
        <p className="typo-title-0 truncate">{title}</p>
      </div>
      <div className="W-[32.0625rem] flex flex-col items-center gap-y-[.25rem]">
        <RoundTooltip
          text={
            maxStudentCount - enrolledStudentCount !== 0
              ? `${maxStudentCount - enrolledStudentCount}명 남았어요`
              : "정원이 모두 찼어요"
          }
        />
        <div className="flex flex-row gap-[.9375rem]">
          <PersonIcon className="w-[1.625rem] text-white" />
          <ProgressBar
            type="ratio"
            current={enrolledStudentCount}
            max={maxStudentCount}
            color="mono"
          />
        </div>
      </div>
    </div>
  );
};

export default Banner;
