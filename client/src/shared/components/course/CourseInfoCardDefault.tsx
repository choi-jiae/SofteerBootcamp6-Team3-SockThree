// CourseInfoCard.tsx (신청 전)
import CalendarIcon from "@/assets/icons/default/calendar.svg?react";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import Button from "@/shared/components/Button";
import { calculateDDay, isBeforeDay } from "@/shared/utils/dateUtils";
import { useParams } from "react-router";
import { useLecture, useLectureInfoSideBar } from "@/shared/api/lectures";

interface CourseInfoCardProps {
  isEnrolled: boolean;
}

const CourseInfoCardDefault = ({ isEnrolled }: CourseInfoCardProps) => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("강좌 ID가 없습니다. URL을 확인해주세요.");
  }
  const {
    data: sideBarInfo,
    isError,
    isLoading,
  } = useLectureInfoSideBar(Number(lectureId));
  const { data: lectureInfo } = useLecture(Number(lectureId));

  if (isLoading) {
    return <p className="text-gray-500">강좌 정보를 불러오는 중...</p>;
  }
  if (isError) {
    return (
      <p className="text-red-500">강좌 정보를 불러오는 데 실패했습니다.</p>
    );
  }
  if (!sideBarInfo)
    return <p className="text-gray-500">강좌 정보가 없습니다.</p>;

  const lectureStatus = createLectureStatus(
    isEnrolled,
    sideBarInfo.endDate,
    calculateDDay,
    isBeforeDay
  );

  const handleButtonClick = () => {
    //@TODO: 강좌 신청 로직 구현
  };

  return (
    <article className="flex h-fit w-[20.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-6 shadow-sm">
      {/* 기수 라벨 */}
      <span className="flex w-fit items-center rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 px-[1rem] py-[0.5rem] text-white">
        {sideBarInfo?.cohort === 1 ? "신규" : `${sideBarInfo?.cohort}기`}
      </span>
      {/* 강좌 제목 */}
      <h3 className="text-xl font-extrabold text-gray-900">
        {lectureInfo?.name}
      </h3>
      {/* 강좌 업로드 일시 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarIcon className="w-[1.2rem]" />
          <span>강좌 업로드 일시</span>
        </div>
        <ul className="flex flex-col gap-2">
          {sideBarInfo?.uploadTimesList.map(({ dayOfWeek, scheduledAt }, i) => (
            <li key={`${dayOfWeek}-${i}`} className="flex items-center gap-3">
              <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-[0.6rem] border border-gray-300">
                {dayOfWeek}
              </span>
              <span className="text-sm text-gray-900">{scheduledAt}</span>
            </li>
          ))}
        </ul>
      </section>
      {/* 가로선 */}
      <div className="h-px w-full bg-gray-200" />
      {/* 강좌 기간 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarIcon className="w-[1.2rem]" />
          <span>강좌 기간</span>
        </div>
        <p className="typo-body-4 tracking-tight text-gray-800">
          {sideBarInfo?.start} ~ {sideBarInfo?.endDate}
        </p>
      </section>
      {/* 가로선 */}
      <div className="h-px w-full bg-gray-200" />
      {/* 난이도 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <StarIcon className="w-[1.1rem] text-[#CFEFEF]" />
          <span>난이도</span>
        </div>
        <p className="typo-body-4 tracking-tight text-gray-800">
          {sideBarInfo?.level}
        </p>
      </section>
      <div className="h-px w-full bg-gray-200" />
      {/* 수강료 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="flex h-[1.2rem] w-[1.2rem] content-center items-center justify-center rounded-full bg-[#CFEFEF] p-[0.2rem] text-[0.7rem] text-white">
            ₩
          </div>
          <span>수강료</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="typo-body-4 tracking-tight text-gray-800">
            {sideBarInfo?.fee}
          </span>
          <span className="text-sm text-gray-500">/ 시간</span>
        </div>
      </section>
      <footer className="flex w-full justify-center">
        <Button
          variant="default"
          size="md"
          className="typo-body-4"
          disabled={lectureStatus.isDisabled}
          onClick={handleButtonClick}
        >
          {lectureStatus.buttonLabel}
        </Button>
      </footer>
    </article>
  );
};

export default CourseInfoCardDefault;

const createLectureStatus = (
  isEnrolled: boolean,
  endDate: string | Date,
  calculateDDay: (targetDate: string | Date) => number,
  isBeforeDay: (date: string | Date, cmp?: string | Date) => boolean
) => {
  return {
    buttonStatus: isEnrolled
      ? "attending"
      : isBeforeDay(endDate)
        ? "recruiting"
        : "closed",
    get isDisabled() {
      return this.buttonStatus === "closed" || isEnrolled;
    },
    get buttonLabel() {
      return isEnrolled
        ? `강좌 종료 D-${calculateDDay(endDate)}일`
        : this.buttonStatus === "recruiting"
          ? "강좌 신청하기"
          : "신청이 종료됐어요";
    },
  };
};
