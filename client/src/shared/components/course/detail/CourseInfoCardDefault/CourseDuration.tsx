import CalendarIcon from "@/assets/icons/default/calendar.svg?react";

const CourseDuration = ({
  startDate,
  endDate,
}: {
  startDate?: string;
  endDate?: string;
}) => {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <CalendarIcon className="w-[1.2rem]" />
        <span>강좌 기간</span>
      </div>
      <p className="typo-body-4 tracking-tight text-gray-800">
        {startDate && `${startDate} ~ ${endDate}`}
      </p>
    </section>
  );
};

export default CourseDuration;
