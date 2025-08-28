import CalendarIcon from "@/assets/icons/default/calendar.svg?react";

interface CourseUploadTimesListProps {
  uploadTimesList?: {
    dayOfWeek: string;
    scheduledAt: string;
  }[];
}

const UploadTimeItem = ({
  key,
  dayOfWeek,
  scheduledAt,
}: {
  key: number | string;
  dayOfWeek: string;
  scheduledAt: string;
}) => (
  <li key={key} className="flex w-fit items-center gap-2 text-sm text-gray-700">
    <div className="flex items-center rounded-10 border border-gray-400 p-[0.5rem]">
      <span className="typo-label-3 text-gray-800">{dayOfWeek}</span>
    </div>
    <span className="text-gray-800">{scheduledAt.substring(0, 5)}</span>
  </li>
);

const CourseUploadTimesList = ({
  uploadTimesList,
}: CourseUploadTimesListProps) => {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <CalendarIcon className="w-[1.2rem]" />
        <span>강좌 업로드 일시</span>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {uploadTimesList?.map(({ dayOfWeek, scheduledAt }, i) =>
          UploadTimeItem({
            key: i,
            dayOfWeek,
            scheduledAt,
          })
        )}
      </ul>
    </section>
  );
};

export default CourseUploadTimesList;
