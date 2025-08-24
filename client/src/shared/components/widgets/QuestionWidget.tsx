import Button from "@/shared/components/Button";
import renderBullets from "@/shared/components/widgets/renderBullet";
import { type QnaItem, useQnaWidget } from "@/shared/api/lectures";
import { useNavigate } from "react-router";
import React, { useEffect, useRef, useState } from "react";
import {
  getQnaByLecture,
  useCreateQuestion,
} from "@/domain/student/api/qna.ts";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";

interface QuestionWidgetProps {
  size: "small" | "large";
}

const QuestionWidget = ({ size }: QuestionWidgetProps) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) throw new Error("lectureId is required");
  const navigate = useNavigate();
  const { data: qnaInfo } = useQnaWidget(lectureId);

  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const [totalQuestions, setTotalQuestions] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    getQnaByLecture(lectureId, { page: 0, size: 4 })().then(
      ({ totalElements }) => setTotalQuestions(totalElements)
    );
  }, [lectureId]);

  const { recentQuestions, myQuestions } = qnaInfo || {
    recentQuestions: [],
    myQuestions: [],
  };

  if (size === "small") {
    return (
      <SmallQuestionWidget
        questionList={recentQuestions}
        totalQuestionLen={totalQuestions}
        onClick={() => navigate(`/course/${lectureId}/questions`)}
      />
    );
  }
  if (size === "large") {
    return (
      <LargeQuestionWidget
        recentQuestionList={recentQuestions}
        onClickRecentQuestions={() =>
          navigate(`/course/${lectureId}/questions`)
        }
        onClickMyQuestions={() =>
          navigate(`/course/${lectureId}/questions?filter=my`)
        }
        myQuestionList={myQuestions}
      />
    );
  }
  return null;
};

export default QuestionWidget;

// Small widget
const SmallQuestionWidget = ({
  questionList,
  totalQuestionLen,
  onClick,
}: {
  questionList: QnaItem[];
  totalQuestionLen: number | undefined;
  onClick?: () => void;
}) => (
  <div className="flex h-[20.5rem] w-[20.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
    <Header title="질문있어요!" />
    <Divider />
    <div className="typo-label-4 flex w-full justify-between text-gray-500">
      총 {totalQuestionLen}개
      <button
        type="button"
        onClick={onClick}
        className="typo-label-4 cursor-pointer px-2 text-gray-500 hover:text-main-500"
      >
        더보기 &gt;
      </button>
    </div>
    <ul className="flex h-[13.6875rem] flex-col gap-[.75rem] text-gray-700">
      {renderBullets(
        questionList.map((item) => ({
          id: item.qnaId,
          text: item.questionTitle,
        }))
      )}
    </ul>
  </div>
);

// Large widget
const LargeQuestionWidget = ({
  recentQuestionList,
  myQuestionList,
  onClickRecentQuestions,
  onClickMyQuestions,
}: {
  recentQuestionList: QnaItem[];
  onClickRecentQuestions?: () => void;
  myQuestionList: QnaItem[];
  onClickMyQuestions?: () => void;
}) => {
  const { mutate: onSubmit } = useCreateQuestion();
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  if (!lectureId) {
    throw new Error("lectureId is required");
  }

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (!textareaRef.current?.value) return; // 내용이 비어있다면 toast
    const content = textareaRef.current?.value;
    const tmpTitle = content.split("\n")[0];

    console.log(tmpTitle);
    console.log(content);

    return onSubmit(
      {
        lectureId,
        questionTitle: tmpTitle,
        questionContent: content,
      },
      {
        onSuccess: () => {
          if (textareaRef.current) {
            textareaRef.current.value = "";
          }
        },
      }
    );
  };

  return (
    <div className="flex h-[20.5rem] w-[63.5rem] flex-row gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
      {/** 최근 질문 */}
      <QuestionSection
        title="최근 질문"
        subtitle="더보기 &gt;"
        onClick={onClickRecentQuestions}
      >
        <ul className="flex flex-1 flex-col gap-[.75rem] overflow-hidden">
          {renderBullets(
            recentQuestionList.map((item) => ({
              id: item.qnaId,
              text: item.questionTitle,
            }))
          )}
        </ul>
      </QuestionSection>

      {/** 내가 한 질문 */}
      <QuestionSection
        title="내가 한 질문"
        subtitle="내가 했던 질문이에요"
        onClick={onClickMyQuestions}
      >
        <ul className="flex flex-1 flex-col gap-[.75rem] overflow-hidden">
          {renderBullets(
            myQuestionList.map((item) => ({
              id: item.qnaId,
              text: item.questionTitle,
            }))
          )}
        </ul>
      </QuestionSection>

      {/** 나도 질문하기 */}
      <QuestionSection title="질문하기">
        <textarea
          ref={textareaRef}
          placeholder="빠른 질문을 해보세요."
          className="h-[120px] resize-none rounded-10 bg-gray-100 p-[1rem] placeholder:text-gray-500 focus:outline-none"
        />
        <Button
          variant="outline"
          size="lgFlexible"
          textSize="title5"
          onClick={handleSubmit}
        >
          질문 등록하기
        </Button>
      </QuestionSection>
    </div>
  );
};

const Header = ({ title }: { title: string }) => (
  <div className="flex h-[30px] items-center justify-between">
    <span className="typo-title-3">{title}</span>
  </div>
);

const Divider = () => <div className="h-[.0625rem] bg-gray-300" />;

const QuestionSection = ({
  title,
  subtitle,
  onClick,
  children,
}: {
  title: string;
  subtitle?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}) => {
  return (
    <div className="flex flex-1 flex-col gap-[1rem]">
      <Header title={title} />
      <Divider />
      {subtitle && (
        <>
          <span
            onClick={onClick}
            className="typo-label-4 cursor-pointer text-gray-500 hover:text-main-500"
          >
            {subtitle}
          </span>
        </>
      )}
      <div className="flex flex-1 flex-col gap-[.75rem] text-gray-700">
        {children}
      </div>
    </div>
  );
};
