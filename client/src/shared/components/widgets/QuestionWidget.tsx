import Button from "@/shared/components/Button";
import renderBullets from "@/shared/components/widgets/renderBullet";
import { type QnaItem, useQnaWidget } from "@/shared/api/lectures";
import { useParams } from "react-router";
import React from "react";

interface QuestionWidgetProps {
  size: "small" | "large";
}

const QuestionWidget = ({ size }: QuestionWidgetProps) => {
  const { courseId: lectureId } = useParams<{ courseId: string }>();
  if (!lectureId) {
    throw new Error("lectureId is required");
  }
  const { data: qnaInfo } = useQnaWidget(Number(lectureId));
  const { recentQuestions, myQuestions } = qnaInfo || {
    recentQuestions: [],
    myQuestions: [],
  };

  if (size === "small") {
    return <SmallQuestionWidget questionList={recentQuestions} />;
  }
  if (size === "large") {
    return (
      <LargeQuestionWidget
        recentQuestionList={recentQuestions}
        myQuestionList={myQuestions}
      />
    );
  }
  return null;
};

export default QuestionWidget;

// Small widget
const SmallQuestionWidget = ({ questionList }: { questionList: QnaItem[] }) => (
  <div className="flex h-[20.5rem] w-[20.5rem] flex-col gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
    <Header title="질문있어요!" />
    <Divider />
    <span className="typo-label-4 text-gray-500">
      총 {questionList.length}개
    </span>
    <ul className="flex h-[13.6875rem] flex-col gap-[.75rem] text-gray-700">
      {renderBullets(
        questionList.map((item) => ({
          id: item.qnaId,
          text: item.questionTitle,
        })),
        (id) => console.log(`Bullet with id ${id} clicked`)
      )}
    </ul>
  </div>
);

// Large widget
const LargeQuestionWidget = ({
  recentQuestionList,
  myQuestionList,
}: {
  recentQuestionList: QnaItem[];
  myQuestionList: QnaItem[];
}) => (
  <div className="flex h-[20.5rem] w-[63.5rem] flex-row gap-[1rem] rounded-[1.25rem] bg-white p-[1.5rem]">
    {/** 최근 질문 */}
    <QuestionSection
      title="질문있어요!"
      subtitle={`총 ${recentQuestionList.length}개`}
    >
      <ul className="flex flex-1 flex-col gap-[.75rem] overflow-y-auto">
        {renderBullets(
          recentQuestionList.map((item) => ({
            id: item.qnaId,
            text: item.questionTitle,
          })),
          (id) => console.log(`Bullet with id ${id} clicked`)
        )}
      </ul>
    </QuestionSection>

    {/** 내가 한 질문 */}
    <QuestionSection title="내가 한 질문" subtitle="내가 했던 질문이에요">
      <ul className="flex flex-1 flex-col gap-[.75rem] overflow-y-auto">
        {renderBullets(
          myQuestionList.map((item) => ({
            id: item.qnaId,
            text: item.questionTitle,
          })),
          (id) => console.log(`Bullet with id ${id} clicked`)
        )}
      </ul>
    </QuestionSection>

    {/** 나도 질문하기 */}
    <QuestionSection title="질문하기">
      <textarea
        placeholder="질문을 입력해주세요."
        className="flex-1 resize-none rounded-[.9375rem] bg-gray-100 p-[1rem] placeholder:text-gray-500 focus:outline-none"
      />
      <Button variant="outline" size="lgFlexible" textSize="title5">
        질문 등록하기
      </Button>
    </QuestionSection>
  </div>
);

const Header = ({ title }: { title: string }) => (
  <div className="flex h-[2.1875rem] items-center justify-between">
    <span className="typo-title-3">{title}</span>
  </div>
);

const Divider = () => <div className="h-[.0625rem] bg-gray-300" />;

const QuestionSection = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div className="flex flex-1 flex-col gap-[1rem]">
      <Header title={title} />
      <Divider />
      {subtitle && (
        <span className="typo-label-4 text-gray-500">{subtitle}</span>
      )}
      <div className="flex flex-1 flex-col gap-[.75rem] text-gray-700">
        {children}
      </div>
    </div>
  );
};
