import RightArrowIcon from "@/assets/icons/default/arrow-right.svg?react";

interface MyPageCardProps {
  subTitle: string;
  title: string;
  courseThumbnail?: string;
  onClick?: () => void;
}
const MyPageCard = ({
  subTitle,
  title,
  courseThumbnail,
  onClick,
}: MyPageCardProps) => {
  return (
    <div
      className="relative flex h-[28.0956rem] w-[22.625rem] cursor-pointer flex-col items-end justify-between overflow-hidden rounded-[1.25rem] px-[1.25rem] py-[1.9238rem] transition-all duration-700 ease-in-out hover:w-[43.9375rem] hover:-translate-y-5 hover:shadow-main"
      onClick={onClick}
    >
      {!courseThumbnail && (
        <div className="typo-body-5 absolute inset-0 z-10 h-full w-full items-center p-7 text-white">
          아직 강좌가 없어요 <br /> 강좌를 수강하거나 찜해보세요!
        </div>
      )}
      {courseThumbnail && (
        <>
          <img
            src={courseThumbnail}
            alt={`${title} 강좌 썸네일`}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/50" />
        </>
      )}
      {!courseThumbnail && <div className="absolute inset-0 bg-gray-400" />}
      <RightArrowIcon className="relative z-10 h-[1.5rem] w-[1.5rem] text-white" />
      <div className="relative z-10 flex w-full flex-col justify-start">
        <span className="typo-body-0 text-white">{subTitle}</span>
        <span className="typo-title-1 text-white">{title}</span>
      </div>
    </div>
  );
};

export default MyPageCard;
