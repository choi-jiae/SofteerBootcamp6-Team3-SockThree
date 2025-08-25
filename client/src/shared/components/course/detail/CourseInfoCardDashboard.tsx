import { PieChart, Pie, Cell, Label } from "recharts";
import { calculateDDay, formatDate } from "@/shared/utils/dateUtils";
import { useLectureSideInfoMyStatus } from "@/domain/student/api/lectures";
import { useParams } from "react-router";
import { useLecture } from "@/shared/api/lectures";
import Button from "@/shared/components/Button";

const CourseInfoCardDashboard = () => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  const { data: cardInfo } = useLectureSideInfoMyStatus(Number(lectureId));
  const { data: lectureInfo } = useLecture(Number(lectureId)); // for D-day: endDate

  const dDayLabel =
    calculateDDay(lectureInfo?.endDate) < 0
      ? "수강이 종료되었습니다"
      : `강좌 종료 D-${calculateDDay(lectureInfo?.endDate)}일`;

  return (
    <article className="flex h-fit w-[20.5rem] flex-col gap-[1.4rem] rounded-[1.25rem] bg-white p-6 shadow-sm">
      {/* 타이틀 */}
      <h3 className="text-xl font-extrabold text-gray-900">나의 강좌 현황</h3>

      {/* 내 진도율 */}
      <section className="flex flex-col gap-3">
        <span className="text-sm text-gray-500">내 진도율</span>
        <div className="flex w-full items-center justify-center">
          <ProgressDonut value={cardInfo?.lectureProgressRate || 0} />
        </div>
      </section>

      {/* 구분선 */}
      <div className="h-px w-full bg-gray-200" />

      {/* 학습 시간 */}
      <section className="flex items-center justify-between">
        <span className="text-sm text-gray-500">학습 시간</span>
        <span className="typo-label-0 text-gray-900">
          {cardInfo &&
            `${cardInfo?.totalVideoDurationHour}시간 / ${cardInfo?.lectureVideoCount}강`}
        </span>
      </section>

      {/* 구분선 */}
      <div className="h-px w-full bg-gray-200" />

      {/* 이번주 과제 제출 */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>이번주 과제 제출</span>
          <span>
            {cardInfo?.assignmentDueDateTime
              ? formatDate(cardInfo?.assignmentDueDateTime, ".")
              : "없음"}
          </span>
        </div>
        {cardInfo?.assignmentName && (
          <div className="flex flex-1 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-[0.5rem] w-[0.5rem] rounded-full bg-main-400" />
              <span className="typo-label-0 line-clamp-1 max-w-[7rem] text-gray-900">
                {cardInfo?.assignmentName}
              </span>
            </div>
            <span
              className={
                cardInfo?.isAssignmentSubmitted
                  ? "typo-label-3 text-main-300"
                  : "typo-label-3 text-gray-800"
              }
            >
              {cardInfo?.isAssignmentSubmitted ? "제출 완료" : "미제출"}
            </span>
          </div>
        )}
      </section>

      {/* 남은 기간 배너 */}
      <Button
        variant="default"
        size="md"
        className="typo-body-4 w-full"
        disabled
      >
        {dDayLabel}
      </Button>
    </article>
  );
};

export default CourseInfoCardDashboard;

const ProgressDonut = ({ value }: { value: number }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const data = [
    { name: "progress", value: clamped },
    { name: "rest", value: 100 - clamped },
  ];

  const size = 152;
  const thickness = 24;
  const outer = size / 2;
  const inner = outer - thickness;

  return (
    <PieChart width={size} height={size}>
      <defs>
        <linearGradient id="donutGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#20C997" />
          <stop offset="100%" stopColor="#0B50FD" />
        </linearGradient>
      </defs>
      <Pie
        data={data}
        dataKey="value"
        startAngle={90} // 12시 방향 시작
        endAngle={-270} // 시계 방향으로 진행
        innerRadius={inner}
        outerRadius={outer}
        stroke="none"
        paddingAngle={0}
        cornerRadius={0}
        isAnimationActive={false}
      >
        {/* 진행 구간 = 그라디언트 */}
        <Cell fill="url(#donutGradient)" />
        {/* 나머지 구간 = 회색 */}
        <Cell fill="#E1E6EC" />

        {/* 가운데 퍼센트 라벨 */}
        <Label
          value={`${clamped}%`}
          position="center"
          className="fill-gray-800 text-xl font-bold"
        />
      </Pie>
    </PieChart>
  );
};
