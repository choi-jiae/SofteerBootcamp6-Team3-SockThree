import * as React from "react";
import PeopleIcon from "@/assets/icons/gradient/people.svg?react";
import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarAngleAxis,
  PolarGrid,
} from "recharts";
import {
  type LectureStatisticsResponse,
  useLectureStatistics,
} from "@/shared/api/lectures";
import { useStudentStatsWidget } from "@/shared/hook/widget/useStudentStatsWidget";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { ratioToPercent } from "@/shared/utils/numberUtils.ts";

export interface StudentStatsWidgetProps extends LectureStatisticsResponse {
  size: "small" | "large";
}

const StudentStatsWidget = ({ size }: StudentStatsWidgetProps) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: statInfo } = useLectureStatistics(lectureId);

  const { videoStatistics, assignmentStatistics, ageGroupStatistics } =
    statInfo || {};

  const data = useStudentStatsWidget({
    videoStatistics,
    assignmentStatistics,
    ageGroupStatistics,
  });

  if (size === "small") {
    return <SmallStatsWidget data={data} />;
  }
  if (size === "large") {
    return <LargeStatsWidget data={data} />;
  }
  return null;
};

export default StudentStatsWidget;

// size: small
const SmallStatsWidget = ({
  data,
}: {
  data: ReturnType<typeof useStudentStatsWidget>;
}) => (
  <div className="flex h-[20.5rem] w-[20.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
    <Header title="전체 수강생 현황" />
    <FramedBox>
      {data.hasVideoData ? (
        <div className="flex h-full flex-col items-center justify-center gap-[0.5rem]">
          <MetricPill
            label={data.videoMetrics.top.label}
            value={data.videoMetrics.top.value}
          />
          <MetricPill
            label={data.videoMetrics.bottom.label}
            value={data.videoMetrics.bottom.value}
          />
          <span className="typo-label-3 mt-2 text-gray-600">
            평균 수강 강좌
          </span>
        </div>
      ) : (
        <EmptyState />
      )}
    </FramedBox>
  </div>
);

// size: large
const LargeStatsWidget = ({
  data,
}: {
  data: ReturnType<typeof useStudentStatsWidget>;
}) => (
  <div className="flex h-[20.5rem] w-[63.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
    <Header title="전체 수강생 현황" />
    <div className="flex h-full w-full gap-[1rem]">
      {data.assignmentChartData && (
        <>
          <VideoStatsWidget
            hasData={data.hasVideoData ?? false}
            metrics={data.videoMetrics}
          />
          <AssignmentStatsWidget
            hasData={data.hasAssignmentData}
            chartData={data.assignmentChartData}
          />
          <AgeStatsWidget
            hasData={data.hasAgeData ?? false}
            chartData={data.ageChartData}
          />
        </>
      )}
    </div>
  </div>
);

// video stats
const VideoStatsWidget = ({
  hasData,
  metrics,
}: {
  hasData: boolean;
  metrics: ReturnType<typeof useStudentStatsWidget>["videoMetrics"];
}) => (
  <FramedBox>
    {hasData ? (
      <div className="flex h-full flex-col items-center justify-between py-[1.5rem]">
        <div className="flex flex-col gap-[0.5rem]">
          <MetricPill label={metrics.top.label} value={metrics.top.value} />
          <MetricPill
            label={metrics.bottom.label}
            value={metrics.bottom.value}
          />
        </div>
        <span className="typo-label-3 mt-2 text-gray-900">평균 수강 강좌</span>
      </div>
    ) : (
      <EmptyState />
    )}
  </FramedBox>
);

// assignment stats
const AssignmentStatsWidget = ({
  hasData,
  chartData,
}: {
  hasData: boolean;
  chartData: Array<{ name: string; value: number }>;
}) => (
  <FramedBox>
    {hasData && chartData.length ? (
      <div className="flex h-full w-full flex-col items-center justify-between pb-[1.5rem]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 30, left: 30, right: 30, bottom: 10 }}
          >
            <CartesianGrid vertical horizontal={false} />
            <XAxis dataKey="name" tickLine={false} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#00bfae"
              fill="url(#assignmentGradient)"
              dot={{
                r: 5,
                stroke: "#00bfae",
                strokeWidth: 2,
                fill: "#fff",
              }}
              activeDot={<CustomActiveDot />}
            />
            <defs>
              <linearGradient
                id="assignmentGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor="#00bfae" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#00bfae" stopOpacity={0} />
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
        <span className="typo-label-3 text-gray-900">평균 과제 제출률</span>
      </div>
    ) : (
      <EmptyState />
    )}
  </FramedBox>
);

// 연령 통계 위젯
const AgeStatsWidget = ({
  hasData,
  chartData,
}: {
  hasData: boolean;
  chartData: Array<{ subject: string; female: number; male: number }>;
}) => (
  <FramedBox>
    {hasData ? (
      <div className="flex h-full w-full flex-col items-center justify-between pt-[1rem] pb-[1.5rem]">
        <ResponsiveContainer width="90%" height="90%">
          <RadarChart data={chartData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" />
            <Radar
              name="여성"
              dataKey="female"
              stroke="#ff6b9d"
              fill="#ff6b9d"
              fillOpacity={0.3}
            />
            <Radar
              name="남성"
              dataKey="male"
              stroke="#4dabf7"
              fill="#4dabf7"
              fillOpacity={0.3}
            />
          </RadarChart>
        </ResponsiveContainer>
        <span className="typo-label-3 text-gray-900">평균 수강 연령</span>
      </div>
    ) : (
      <EmptyState />
    )}
  </FramedBox>
);

// 커스텀 ActiveDot 컴포넌트
const CustomActiveDot = (props: any) => {
  const { cx, cy, payload } = props;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={5}
        stroke="#00bfae"
        strokeWidth={2}
        fill="#fff"
      />
      <text
        className="typo-label-3"
        fill="var(--color-gray-600)"
        x={cx}
        y={cy - 10}
        textAnchor="middle"
      >
        {ratioToPercent(payload.value)}
      </text>
    </g>
  );
};

// 공통 컴포넌트
const Header = ({ title }: { title: string }) => (
  <div className="flex items-center gap-2">
    <span className="typo-title-5 text-gray-900">{title}</span>
    <PeopleIcon className="w-[1.6rem]" />
  </div>
);

const FramedBox = ({ children }: { children: React.ReactNode }) => (
  <div className="flex-1 rounded-[1rem] bg-gradient-to-b from-[#26CAA9] to-[#0B50FD] p-[2px]">
    <div className="flex h-full flex-col items-center justify-center rounded-[0.9rem] bg-white">
      {children}
    </div>
  </div>
);

const MetricPill = ({ label, value }: { label: string; value: string }) => (
  <div className="flex w-[10rem] flex-col gap-1 rounded-[0.75rem] bg-gray-100 py-[1rem] text-center">
    <div className="typo-label-4 text-gray-500">{label}</div>
    <div className="typo-title-6 text-gray-900">{value}</div>
  </div>
);

const EmptyState = () => (
  <div className="flex h-full items-center justify-center">
    <span className="typo-label-1 text-gray-500">아직 통계가 없습니다</span>
  </div>
);
