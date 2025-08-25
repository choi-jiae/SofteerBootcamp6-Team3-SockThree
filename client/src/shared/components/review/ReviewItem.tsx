import StarRate from "@/shared/components/StarRate.tsx";
import GradationChip from "@/shared/components/GradationChip.tsx";
import { formatDate } from "@/shared/utils/dateUtils.ts";
import type { Components } from "@/shared/types/openapi/openapi-type";

type Review = NonNullable<
  Components["schemas"]["PageReviewWithProgressResponse"]["content"]
>[number];

const ReviewItem = ({
  studentName,
  rating,
  content,
  createdDt,
  studentProgressRate,
}: Review) => {
  return (
    <div className="flex flex-col justify-between rounded-10 border-gray-600 bg-white p-[1rem]">
      <div className="flex items-center justify-between">
        <div className="flex flex-row items-center gap-[0.5rem]">
          <div className="typo-label-2 text-gray-500">{studentName}</div>
          <StarRate value={rating} />
        </div>
        <GradationChip>
          <div className="flex gap-[0.25rem]">
            <span className="typo-label-3 text-gray-900">
              {studentProgressRate}%
            </span>
            <span className="typo-label-4 text-gray-600">수강</span>
          </div>
        </GradationChip>
      </div>
      <p className="scrollbar-hide h-[112px] w-full overflow-y-auto text-sm wrap-break-word whitespace-pre-wrap">
        {content}
      </p>
      <p className="mt-[0.5rem] text-xs text-gray-400">
        작성일: {formatDate(new Date(createdDt), ".")}
      </p>
    </div>
  );
};

export default ReviewItem;
