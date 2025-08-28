import AvatarSrc from "@/assets/logo/default-avatar.svg";
import StarIcon from "@/assets/icons/default/yellow-star.svg?react";
import GradationChip from "@/shared/components/GradationChip";
import { useTeacherWidget } from "@/shared/api/lectures";
import { useInstructorWidget } from "@/shared/hook/widget/useInstructorInfoWidget";
import renderBullets from "@/shared/components/widgets/renderBullet";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";

export interface InstructorInfoWidgetProps {
  size: "small" | "large";
}

const InstructorWidget = ({ size }: InstructorInfoWidgetProps) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: instructorInfo } = useTeacherWidget(lectureId);

  const data = useInstructorWidget(instructorInfo);

  if (size === "small") {
    return <SmallInfoWidget data={data} />;
  }
  if (size === "large") {
    return <LargeInfoWidget data={data} />;
  }
  return null;
};

const SmallInfoWidget = ({
  data,
}: {
  data: ReturnType<typeof useInstructorWidget>;
}) => {
  return (
    <div className="flex h-[20.5rem] w-[20.5rem] flex-col justify-center gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
      {data.profileImageUrl && (
        <>
          <div className="flex items-center gap-[.75rem]">
            <Avatar src={data.profileImageUrl} />
            <div className="flex flex-col">
              <div className="flex items-end gap-[.5rem]">
                <span className="typo-title-4 text-gray-900">{data.name}</span>
                {data.job ? (
                  <span className="typo-label-3 text-gray-500">{data.job}</span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-start gap-[.75rem]">
            <GradationChip>
              <div className="typo-label-4 flex items-center gap-0.5">
                <span className="text-gray-600">질문 답변율</span>
                <span className="typo-label-3">{data.qnaResponseRate}%</span>
              </div>
            </GradationChip>
            <div className="flex items-end justify-center gap-1">
              <StarIcon className="w-[1rem] text-amber-400" />
              <span className="typo-label-0">{data.rating}</span>
            </div>
          </div>

          <p className="typo-body-6 text-gray-700">{data.tagline}</p>

          <div className="h-px bg-gray-300" />

          <div className="flex flex-col gap-[1rem]">
            <span className="typo-label-2 text-gray-500">강사 정보</span>
            <ul className="flex flex-col gap-[.5rem] text-gray-700">
              {data.leftBullets && renderBullets(data.leftBullets)}
            </ul>
          </div>
        </>
      )}
    </div>
  );
};

const LargeInfoWidget = ({
  data,
}: {
  data: ReturnType<typeof useInstructorWidget>;
}) => {
  return (
    <div className="flex h-[20.5rem] w-[63.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
      {data.profileImageUrl && (
        <>
          {/* 상단 영역 */}
          <div className="flex w-full flex-1/4 items-center justify-start gap-[4rem]">
            {/* 프로필 영역 */}
            <section className="flex items-center gap-[1.25rem]">
              <Avatar src={data.profileImageUrl} size="lg" />
              <div className="flex flex-col gap-[0.75rem]">
                <div className="flex items-center gap-[.5rem]">
                  <span className="typo-title-4 text-gray-900">
                    {data.name}
                  </span>
                  <span className="typo-label-2 text-gray-500">
                    {data.job ?? ""}
                  </span>
                </div>
                <div className="flex items-center justify-start gap-[.75rem]">
                  <GradationChip>
                    <div className="typo-label-4 flex items-center gap-1">
                      <span className="text-gray-600">질문 답변율</span>
                      <span className="typo-label-3">
                        {data.qnaResponseRate}%
                      </span>
                    </div>
                  </GradationChip>
                  <div className="flex items-end justify-center gap-1">
                    <StarIcon className="w-[1rem] text-amber-400" />
                    <span className="typo-label-0">{data.rating}</span>
                  </div>
                </div>
                <p className="typo-body-6 text-gray-700">{data.tagline}</p>
              </div>
            </section>

            <div className="h-full w-px self-start bg-gray-300" />

            <section className="flex flex-col gap-[1rem]">
              <span className="typo-label-2 text-gray-500">강사 정보</span>
              <ul className="grid grid-cols-2 gap-x-[4rem] gap-y-[.75rem] text-gray-700">
                {data.leftBullets &&
                  data.rightBullets &&
                  renderBullets([...data.leftBullets, ...data.rightBullets])}
              </ul>
            </section>
          </div>

          <div className="h-px w-full bg-gray-300" />

          {data.stats && data.stats.length > 0 ? (
            <section className="grid grid-cols-6 gap-[.75rem]">
              {data.stats.map((s) => (
                <StatBox key={s.key} label={s.label} value={s.value} />
              ))}
            </section>
          ) : null}
        </>
      )}
    </div>
  );
};

const Avatar = ({
  src,
  size = "md",
}: {
  src?: string | null;
  size?: "md" | "lg";
}) => {
  const box = size === "lg" ? "h-[6.5rem] w-[6.5rem]" : "h-[3.5rem] w-[3.5rem]";
  return (
    <img
      src={src ?? AvatarSrc}
      alt="avatar"
      className={`${box} rounded-full bg-white object-cover`}
    />
  );
};

const StatBox = ({ label, value }: { label: string; value: string }) => (
  <div className="flex h-[4.25rem] flex-col items-center justify-center gap-[0.25rem] rounded-[.75rem] bg-gray-50">
    <span className="typo-label-3 text-gray-500">{label}</span>
    <span className="typo-title-6 text-gray-900">{value}</span>
  </div>
);

export default InstructorWidget;
