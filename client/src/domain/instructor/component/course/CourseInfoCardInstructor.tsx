import { calculateDDay } from "@/shared/utils/dateUtils.ts";
import Button from "@/shared/components/Button.tsx";

const CourseInfoCardInstructor = () => {
  const dDayLabel = `강좌 종료 D-${calculateDDay(new Date())}일`;

  const cohort = 2;
  const number = 30;

  return (
    <div className="flex h-[430px] w-[20.5rem] flex-col justify-between gap-[1rem] rounded-[1.25rem] bg-white p-6 shadow-sm">
      <span className="flex w-fit items-center rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 px-[1rem] py-[0.5rem] text-white">
        {/*{cohort === 1 ? "신규" : `${cohort}기`}*/}
        {cohort}기
      </span>
      <h3 className="typo-title-3 text-gray-900">나의 수강생 현황</h3>
      <div className="typo-label-2 text-gray-600">내 수강생</div>
      <div className="typo-title-5">{number}명</div>
      <div className="h-px w-full bg-gray-200" />
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="typo-label-2 text-gray-600">강좌 업로드 일시</span>
        </div>
        <ul className="flex flex-col gap-2">
          <li className="flex items-center gap-2 text-sm text-gray-700">
            <div className="flex items-center rounded-10 border border-gray-400 p-[0.5rem]">
              <span className="typo-label-3 text-gray-800">월</span>
            </div>
            <span className="text-gray-800">18:00</span>
          </li>
        </ul>
      </section>
      <div className="h-[2px] w-full bg-gray-200" />
      <div className="typo-label-2 text-gray-600">최근 업로드한 영상</div>
      <ul className="flex w-full flex-col items-start justify-between">
        <li className="flex items-center justify-center gap-2">
          <span className="h-[.375rem] w-[.375rem] rounded-full bg-main-500" />
          <div>4주차 영상 제목 제목 제목</div>
        </li>
        <li className="flex items-center justify-center gap-2">
          <span className="h-[.375rem] w-[.375rem] rounded-full bg-main-500" />
          <div>5주차 영상 어쩌고</div>
        </li>
      </ul>

      {/* 남은 기간 배너 */}
      <Button
        variant="default"
        size="md"
        className="typo-body-4 w-full"
        disabled
      >
        {dDayLabel}
      </Button>
    </div>
  );
};

export default CourseInfoCardInstructor;
