import { useNumberParams } from "@/shared/hook/useNumberParams.ts";
import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getQnaByLecture } from "@/domain/student/api/qna.ts";
import CheckIcon from "@/assets/icons/default/mint-check.svg?react";
import { useAuth } from "@/shared/hook/useAuth.tsx";
import InstructorQuestionItem from "@/domain/student/page/course/InstructorQuestionItem.tsx";
import QuestionItem from "@/domain/student/page/course/QuestionItem.tsx";

const QuestionList = () => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { userType } = useAuth();

  const [expandedQuestionIds, setExpandedQuestionIds] = useState<
    Record<number, boolean>
  >({});
  const toggleQuestionItem = (qId: number) => {
    setExpandedQuestionIds((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const [showOnlyMyQuestions, setShowOnlyMyQuestions] = useState(false);

  const PAGE_SIZE = 4;

  const { data, hasNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: [lectureId, "qna", "my"],
    queryFn: ({ pageParam = 0 }) =>
      getQnaByLecture(lectureId ?? 0, {
        page: pageParam,
        size: PAGE_SIZE,
      })(),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      if (lastPage.number === undefined || lastPage.number === null)
        return undefined;
      return lastPage.last ? undefined : lastPage.number + 1;
    },
    throwOnError: true,
  });

  const questions = data?.pages?.flatMap((page) => page.content || []) || [];
  return (
    <div>
      {userType === "student" && (
        <Filter
          showOnlyMyQuestions={showOnlyMyQuestions}
          setShowOnlyMyQuestions={setShowOnlyMyQuestions}
        />
      )}

      <div className="flex flex-col gap-[1rem]">
        {userType === "student" &&
          questions.map((q) => {
            const qExpanded = expandedQuestionIds[q.id];
            return (
              <QuestionItem
                key={q.id}
                expanded={qExpanded}
                onToggle={toggleQuestionItem}
                {...q}
              />
            );
          })}

        {userType === "instructor" &&
          questions.map((q) => {
            return <InstructorQuestionItem key={q.id} {...q} />;
          })}
        {hasNextPage && (
          <button
            className="typo-label-3 mx-auto my-[20px] w-fit cursor-pointer rounded-full border border-main-300 bg-white px-[1rem] py-[0.7rem]"
            onClick={() => fetchNextPage()}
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
  showOnlyMyQuestions,
  setShowOnlyMyQuestions,
}: {
  showOnlyMyQuestions: boolean;
  setShowOnlyMyQuestions: (value: boolean) => void;
}) => {
  return (
    <div
      className="flex cursor-pointer items-center pb-[1rem]"
      onClick={() => setShowOnlyMyQuestions}
    >
      <div className="h-[20px] w-[20px] rounded-sm border border-main-500">
        {showOnlyMyQuestions && <CheckIcon className="h-fit w-fit" />}
      </div>
      <label
        htmlFor="checked-checkbox"
        className="text-md ms-2 cursor-pointer font-medium text-gray-900"
      >
        내 질문만 보기
      </label>
    </div>
  );
};
