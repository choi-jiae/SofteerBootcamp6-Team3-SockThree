import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getMyQna, getQnaByLecture } from "@/domain/student/api/qna.ts";
import CheckIcon from "@/assets/icons/default/mint-check.svg?react";
import { useAuth } from "@/shared/hook/useAuth.tsx";
import InstructorQuestionItem from "@/domain/student/component/question/InstructorQuestionItem";
import QuestionItem from "@/domain/student/component/question/QuestionItem";
import { useSearchParams } from "react-router";

const PAGE_SIZE = 4;

const QuestionList = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { userType } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get("filter"); // "my" || null

  const [expandedQuestionIds, setExpandedQuestionIds] = useState<
    Record<number, boolean>
  >({});
  const toggleQuestionItem = (qId: number) => {
    setExpandedQuestionIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const mine = userType === "student" && filterParam === "my";

  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: mine ? [lectureId, "qna", "my"] : [lectureId, "qna"],
      queryFn: async ({ pageParam = 0 }) => {
        if (mine) {
          return getMyQna(lectureId ?? 0, { page: pageParam, size: PAGE_SIZE });
        }
        return getQnaByLecture(lectureId ?? 0, {
          page: pageParam,
          size: PAGE_SIZE,
        })();
      },
      enabled: !!lectureId,
      initialPageParam: 0,
      getNextPageParam: (lastPage: { last?: boolean; number?: number }) =>
        lastPage?.last ? undefined : (lastPage?.number ?? 0) + 1,
      throwOnError: true,
      placeholderData: (prev) => prev, // 토글 시 깜빡임 완화
    });
  const questions = data?.pages?.flatMap((p: any) => p?.content ?? []) ?? [];

  return (
    <div>
      {userType === "student" && (
        <Filter
          checked={mine}
          onToggle={() => {
            const next = new URLSearchParams(searchParams);
            if (mine)
              next.delete("filter"); // 전체 보기
            else next.set("filter", "my"); // 내 질문만
            setSearchParams(next, { replace: true });
          }}
        />
      )}

      <div className="flex flex-col gap-[1rem]">
        {userType === "student" &&
          questions.map((q: any) => (
            <QuestionItem
              key={q.id}
              expanded={expandedQuestionIds[q.id]}
              onToggle={toggleQuestionItem}
              {...q}
            />
          ))}

        {userType === "instructor" &&
          questions.map((q: any) => (
            <InstructorQuestionItem key={q.id} {...q} />
          ))}

        {hasNextPage && (
          <button
            className="typo-label-3 mx-auto my-[20px] w-fit cursor-pointer rounded-full border border-main-300 bg-white px-[1rem] py-[0.7rem]"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            더보기
          </button>
        )}
      </div>
    </div>
  );
};

export default QuestionList;

const Filter = ({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) => (
  <div
    className="flex cursor-pointer items-center pb-[1rem]"
    onClick={onToggle}
  >
    <div className="h-[20px] w-[20px] rounded-sm border border-main-500">
      {checked && <CheckIcon className="h-fit w-fit" />}
    </div>
    <label className="text-md ms-2 cursor-pointer font-medium text-gray-900">
      내 질문만 보기
    </label>
  </div>
);
