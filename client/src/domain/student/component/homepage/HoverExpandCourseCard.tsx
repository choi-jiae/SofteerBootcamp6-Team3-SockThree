import Chips from "@/shared/components/Chips";
import PersonIcon from "@/assets/icons/default/person.svg?react";
import ProgressBar from "@/shared/components/ProgressBar";
import RoundTooltip from "@/shared/components/RoundTooltip";
import { useNavigate } from "react-router";

export interface HoverExpandCourseCardProps {
  cardData: CardData;
  isActive: boolean;
}

export interface CardData {
  id?: number;
  title?: string;
  mainCategoryName?: string;
  subCategoryName?: string;
  teacherName?: string;
  teacherImg?: string;
  nowStudents?: number;
  maxStudents?: number;
  courseImg?: string;
}

const HoverExpandCourseCard = ({
  cardData,
  isActive,
}: HoverExpandCourseCardProps) => {
  const navigate = useNavigate();
  const handleCard = (lectureId: number) => {
    navigate(`/course/${lectureId}`);
  };

  const resultCard = isActive
    ? expandedCardContainer(cardData, handleCard)
    : closedCardContainer(cardData);
  return resultCard;
};

const expandedCardContainer = (
  cardData: CardData,
  handleCard: (lectureId: number) => void
) => {
  return (
    <div
      className="relative mx-[.8125rem] h-[21.3125rem] w-[54.375rem] cursor-pointer overflow-hidden rounded-[1.875rem] px-[1.4375rem] py-[1.5rem] transition-all duration-600"
      onClick={() => handleCard(cardData.id!)}
    >
      {cardData.courseImg && (
        <>
          <img
            src={cardData.courseImg}
            alt={`${cardData.title} 강좌 썸네일`}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50" />
        </>
      )}
      {!cardData.courseImg && <div className="absolute inset-0 bg-gray-400" />}
      <div className="relative z-10 flex h-full w-full flex-col justify-between text-white">
        {cardTopContainer(cardData)}
        {cardBottomContainer(cardData)}
      </div>
    </div>
  );
};

const closedCardContainer = (cardData: CardData) => {
  return (
    <div className="relative h-[21.3125rem] w-[5rem] overflow-hidden rounded-[3.125rem] py-[1.375rem] opacity-60 transition-all duration-600">
      {cardData.courseImg && (
        <>
          <img
            src={cardData.courseImg}
            alt={`${cardData.title} 강좌 썸네일`}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50" />
        </>
      )}
      {!cardData.courseImg && <div className="absolute inset-0 bg-gray-400" />}
      <div className="relative z-10 flex h-full flex-col items-center justify-end gap-[1rem]">
        <PersonIcon className="h-[1.5625rem] w-[1.625rem]" />
        <div className="typo-body-5 h-[1.5rem] text-white/70">
          {cardData.nowStudents}/{cardData.maxStudents}
        </div>
      </div>
    </div>
  );
};

const cardTopContainer = (cardData: CardData) => {
  return (
    <div className="flex w-full justify-between">
      <div className="flex items-center gap-0.5">
        <img
          src={cardData.teacherImg}
          alt="Teacher"
          className="h-[1.8125rem] w-[1.8125rem] rounded-full object-cover"
        />
        <span className="typo-body-6">{cardData.teacherName}</span>
      </div>
      <div className="flex items-center gap-[1.06rem]">
        {[cardData.mainCategoryName, cardData.subCategoryName]?.map(
          (tag, index) => (
            <Chips key={index} type="field" title={tag!} interactive={false} />
          )
        )}
      </div>
    </div>
  );
};

const cardBottomContainer = (cardData: CardData) => {
  return (
    <div className="flex w-full flex-row items-end justify-between gap-2">
      <div className="flex w-full flex-col gap-[.5rem]">
        <div className="typo-title-1 max-w-[28.125rem] truncate overflow-ellipsis">
          {cardData.title}
        </div>
      </div>
      <div className="W-[32.0625rem] flex flex-col items-center gap-y-[.25rem]">
        <RoundTooltip
          text={`${cardData.maxStudents! - cardData.nowStudents!}명 남았어요`}
        />
        <div className="flex flex-row gap-[.9375rem]">
          <PersonIcon className="h-[1.5625rem] w-[1.625rem]" />
          <ProgressBar
            type="ratio"
            current={cardData.nowStudents}
            max={cardData.maxStudents}
          />
        </div>
      </div>
    </div>
  );
};

export default HoverExpandCourseCard;
