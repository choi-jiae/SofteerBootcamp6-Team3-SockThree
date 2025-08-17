import AvatarSrc from "@/assets/logo/default-avatar.svg";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import GradationChip from "@/shared/components/GradationChip";
import type { TeacherWidgetResponse } from "@/shared/api/lectures";

type Bullet = { id: number; text: string };

export interface InstructorInfoWidgetProps {
  size: "small" | "large";
  instructorInfo: TeacherWidgetResponse;
  job?: string;
}

const InstructorWidget = ({
  size,
  job = "전 골프선수", //@TODO: 백엔드에 전달
  instructorInfo: {
    profileImageUrl: avatarUrl = AvatarSrc,
    name = "김골프",
    qnaResponseRate: trustPercent,
    averageReviewRating: rating,
    instruction: tagline = "골프의 모든 것을 알려드려요!",
    careerList,
    totalLectureCount,
    totalStudentCount,
    experienceCareerCount,
    certificateCareerCount,
    totalReviewCount,
  },
}: InstructorInfoWidgetProps) => {
  const leftBullets: Bullet[] = careerList
    .slice(0, 3)
    .map((text, index) => ({ id: index + 1, text }));
  const rightBullets: Bullet[] = careerList
    .slice(3, 6)
    .map((text, index) => ({ id: index + 4, text }));

  // 통계 정보를 Stat 타입 으로 변환
  const stats = [
    {
      key: "totalClasses",
      label: "총 강좌 진행 수",
      value: `${totalLectureCount.toString()}개`,
    },
    {
      key: "students",
      label: "참여 학생 수",
      value: `${totalStudentCount.toString()}명`,
    },
    {
      key: "experience",
      label: "경력",
      value: `${experienceCareerCount.toString()}년`,
    },
    {
      key: "certs",
      label: "관련 자격증",
      value: `${certificateCareerCount.toString()}개`,
    },
    {
      key: "reviews",
      label: "리뷰",
      value: `${totalReviewCount.toString()}개`,
    },
    {
      key: "avgScore",
      label: "평균 강의 평가",
      value: rating.toFixed(1),
    },
  ];

  if (size === "small") {
    return (
      <div className="flex h-[20.5rem] w-[20.5rem] flex-col justify-center gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
        {/* 프로필 영역 */}
        <div className="flex items-center gap-[.75rem]">
          <Avatar src={avatarUrl} />
          <div className="flex flex-col">
            <div className="flex items-end gap-[.5rem]">
              <span className="typo-title-4 text-gray-900">{name}</span>
              {job ? (
                <span className="typo-label-3 text-gray-500">{job}</span>
              ) : null}
            </div>
          </div>
        </div>
        {/*인기도 영역*/}
        <div className="flex items-center justify-start gap-[.75rem]">
          <GradationChip>
            <div className="typo-label-4 flex items-center gap-0.5">
              <span className="text-gray-600">신뢰도</span>
              <span className="typo-label-3">{trustPercent}%</span>
            </div>
          </GradationChip>
          <div className="flex items-end justify-center gap-1">
            <StarIcon className="w-[1rem]" />
            <span className="typo-label-0">{rating}</span>
          </div>
        </div>
        {/* 태그라인 */}
        <p className="typo-body-6 text-gray-700">{tagline}</p>
        {/* 구분선 */}
        <div className="h-px bg-gray-300" />
        {/* 강사 정보 */}
        <div className="flex flex-col gap-[1rem]">
          <span className="typo-label-2 text-gray-500">강사 정보</span>
          <ul className="flex flex-col gap-[.5rem] text-gray-700">
            {renderBullets(leftBullets)}
          </ul>
        </div>
      </div>
    );
  }

  if (size === "large") {
    return (
      <div className="flex h-[20.5rem] w-[63.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
        {/* 상단 영역 */}
        <div className="flex w-full flex-1/4 items-center justify-start gap-[4rem]">
          {/* 프로필 영역 */}
          <section className="flex items-center gap-[1.25rem]">
            {/* 프로필 이미지 */}
            <Avatar src={avatarUrl} size="lg" />
            {/* 텍스트 영역 */}
            <div className="flex flex-col gap-[0.75rem]">
              {/* 이름 영역 */}
              <div className="flex items-center gap-[.5rem]">
                <span className="typo-title-4 text-gray-900">{name}</span>
                <span className="typo-label-2 text-gray-500">{job ?? ""}</span>
              </div>
              {/* 인기도 영역 */}
              <div className="flex items-center justify-start gap-[.75rem]">
                <GradationChip>
                  <div className="typo-label-4 flex items-center gap-1">
                    <span className="text-gray-600">신뢰도</span>
                    <span className="typo-label-3">{trustPercent}%</span>
                  </div>
                </GradationChip>
                <div className="flex items-end justify-center gap-1">
                  <StarIcon className="w-[1rem]" />
                  <span className="typo-label-0">{rating}</span>
                </div>
              </div>
              {/* 태그라인 영역 */}
              <p className="typo-body-6 text-gray-700">{tagline}</p>
            </div>
          </section>
          {/* 세로 구분선 */}
          <div className="h-full w-px self-start bg-gray-300" />

          {/* 강사 정보(우측 2열) */}
          <section className="flex flex-col gap-[1rem]">
            <span className="typo-label-2 text-gray-500">강사 정보</span>
            <ul className="grid grid-cols-2 gap-x-[4rem] gap-y-[.75rem] text-gray-700">
              {renderBullets([...leftBullets, ...rightBullets])}
            </ul>
          </section>
        </div>

        {/* 하단 구분선 */}
        <div className="h-px w-full bg-gray-300" />

        {/* 하단 지표 6칸 */}
        {stats.length > 0 ? (
          <section className="grid grid-cols-6 gap-[.75rem]">
            {stats.map((s) => (
              <StatBox key={s.key} label={s.label} value={s.value} />
            ))}
          </section>
        ) : null}
      </div>
    );
  }

  return null;
};

const Avatar = ({
  src = AvatarSrc,
  size = "md",
}: {
  src?: string | null;
  size?: "md" | "lg";
}) => {
  const box = size === "lg" ? "h-[6.5rem] w-[6.5rem]" : "h-[3.5rem] w-[3.5rem]";
  return src ? (
    <img
      src={src}
      alt="avatar"
      className={`${box} rounded-full bg-white object-cover`}
    />
  ) : (
    <></>
  );
};

const StatBox = ({ label, value }: { label: string; value: string }) => (
  <div className="flex h-[4.25rem] flex-col items-center justify-center gap-[0.25rem] rounded-[.75rem] bg-gray-50">
    <span className="typo-label-3 text-gray-500">{label}</span>
    <span className="typo-title-6 text-gray-900">{value}</span>
  </div>
);

function renderBullets(list: Bullet[]) {
  return list.map((item) => (
    <li key={item.id} className="flex items-center gap-[.5rem]">
      <span className="h-[.375rem] w-[.375rem] rounded-full bg-main-500" />
      <span className="typo-body-6">{item.text}</span>
    </li>
  ));
}

export default InstructorWidget;
