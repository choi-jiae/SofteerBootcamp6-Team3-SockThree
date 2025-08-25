import GradationChip from "@/shared/components/GradationChip";
import type { Components } from "@/shared/types/openapi/openapi-type";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { useTeacherWidget } from "@/shared/api/lectures";
import { formatDate } from "@/shared/utils/dateUtils.ts";

type Question = NonNullable<
  Components["schemas"]["PageLectureQnaResponse"]["content"]
>[number];

const QuestionItem = ({
  id,
  studentName,
  questionTitle,
  questionContent,
  createdAt,
  answeredAt,
  answer,
  isAnswered,
  expanded,
  onToggle,
}: Question & { expanded: boolean; onToggle: (qId: number) => void }) => {
  return (
    <li className="list-none rounded-20 bg-white p-[1rem]">
      <article className="flex flex-col gap-[0.5rem]">
        <div className="flex flex-1 flex-col gap-[0.3rem]">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-[0.5rem]">
              <h3 className="typo-body-4">{questionTitle}</h3>
              {isAnswered ? (
                <GradationChip>
                  <span className="typo-label-3 text-main-600">답변 완료</span>
                </GradationChip>
              ) : (
                <div className="typo-label-3 flex items-center rounded-10 border-[.0625rem] border-gray-400 bg-gray-100 px-[0.4rem] py-[0.4rem] text-gray-600">
                  미답변
                </div>
              )}
            </div>
            <time className="typo-label-3 text-gray-500">
              {formatDate(createdAt, "-")}
            </time>
          </header>
          <div className="flex justify-between">
            <div className="typo-label-3 text-gray-800">
              작성자: {studentName}
            </div>
          </div>
        </div>

        <QuestionContent
          content={questionContent}
          expanded={expanded}
          onToggle={onToggle}
          id={id}
        />
        {answer && (
          <AnswerContent
            answer={answer}
            answeredAt={formatDate(answeredAt, "-")}
          />
        )}
      </article>
    </li>
  );
};

export default QuestionItem;

const QuestionContent = ({
  content,
  expanded,
  onToggle,
  id,
}: {
  content: string;
  expanded: boolean;
  onToggle: (qId: number) => void;
  id: number;
}) => {
  const MAX_PREVIEW_LEN = 100;
  const isLong = content.length > MAX_PREVIEW_LEN;
  const previewText = isLong
    ? content.slice(0, MAX_PREVIEW_LEN) + "..."
    : content;

  const displayedText = expanded ? content : previewText;

  return (
    <div className="typo-label-2 text-gray-700">
      <span className="typo-label-1 leading-normal">{displayedText}</span>
      <span className="ml-[4px]">
        {isLong && (
          <button
            type="button"
            onClick={() => onToggle(id)}
            aria-expanded={expanded}
            className="typo-label-2 cursor-pointer text-main-600"
          >
            {!expanded ? "더보기" : "접기"}
          </button>
        )}
      </span>
    </div>
  );
};

const AnswerContent = ({
  answer,
  answeredAt,
}: {
  answer: string;
  answeredAt?: string;
}) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const { data: courseInfo } = useTeacherWidget(lectureId ?? 0);
  return (
    <article className="flex flex-col gap-[0.5rem] rounded-xl border border-gray-200 bg-blue-50 p-[1rem]">
      <header className="flex justify-between">
        <div className="typo-label-3">
          <span className="typo-label-5">{courseInfo?.name ?? "OOO"}</span>{" "}
          강사님:
        </div>
        <time className="text-xs text-gray-500">{answeredAt}</time>
      </header>
      <div className="typo-label-1 leading-normal text-gray-700">{answer}</div>
    </article>
  );
};
