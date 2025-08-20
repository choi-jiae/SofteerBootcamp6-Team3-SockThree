import Chips from "@/shared/components/Chips";
import ProgressBar from "@/shared/components/ProgressBar";
import RoundTooltip from "@/shared/components/RoundTooltip";

import HeartIcon from "@/assets/icons/default/heart.svg?react";
import PersonIcon from "@/assets/icons/default/person.svg?react";
import type { LectureBannerResponse } from "@/shared/api/lectures";
import CircleButton from "@/shared/components/CircleButton";
import { useState } from "react";
import {
  useAddBookmark,
  useRemoveBookmark,
} from "@/domain/student/api/bookmarks";

interface CourseInfoCardProps {
  bannerInfo?: LectureBannerResponse;
}

const Banner = ({ bannerInfo }: CourseInfoCardProps) => {
  return (
    <div
      className="relative h-[21.3125rem] w-full rounded-[1.25rem] bg-cover bg-center"
      style={{
        backgroundImage: bannerInfo?.presignedImageURL
          ? `url(${bannerInfo?.presignedImageURL})`
          : undefined,
      }}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[1.875rem] bg-gradient-to-t from-black to-transparent px-[1.5625rem] py-[1.25rem]">
        <div className="flex h-full flex-col justify-between text-white">
          {bannerInfo && BannerTopContainer(bannerInfo)}
          {bannerInfo && BannerBottomContainer(bannerInfo)}
        </div>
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
  const [favorite, setFavorite] = useState(false);
  const removeBookmark = useRemoveBookmark();
  const addBookmark = useAddBookmark(lectureId ?? 0);
  const handleFavorite = (lectureId: number) => {
    const newFavorite = !favorite;
    setFavorite(newFavorite);
    if (!newFavorite) {
      removeBookmark.mutate(
        {
          lectureId,
        },
        {
          onError: (error) => {
            console.error("북마크 제거 실패:", error);
            setFavorite(true);
          },
        }
      );
    } else {
      addBookmark.mutate(
        {
          lectureId,
        },
        {
          onError: (error) => {
            console.error("북마크 추가 실패:", error);
            setFavorite(false);
          },
        }
      );
    }
  };

  return (
    <div className="flex w-full justify-between">
      <div className="flex flex-row items-center gap-[0.6rem]">
        <CircleButton
          variant="ghost"
          onClick={() => handleFavorite(lectureId ?? 0)}
          icon={
            favorite ? (
              <HeartIcon className="w-[1.75rem] text-main-500" />
            ) : (
              <HeartIcon className="w-[1.75rem] text-white/50" />
            )
          }
        />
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
