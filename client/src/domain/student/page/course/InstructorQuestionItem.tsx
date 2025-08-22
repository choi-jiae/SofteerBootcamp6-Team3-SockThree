import React, { useMemo, useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import GradationChip from "@/shared/components/GradationChip";
import type { Components } from "@/shared/types/openapi-type";
import { useNumberParams } from "@/shared/hook/useNumberParams";
import { formatDate } from "@/shared/utils/dateUtils";

type Question = NonNullable<
  Components["schemas"]["PageLectureQnaResponse"]["content"]
>[number];

type Props = Question & {
  defaultExpanded?: boolean;
};

const MAX_PREVIEW_LEN = 100;

const InstructorQuestionItem: React.FC<Props> = ({
  id,
  studentName,
  questionTitle,
  questionContent,
  createdAt,
  isAnswered,
  answer,
  answeredAt,
}) => {
  const { courseId: lectureId } = useNumberParams(["courseId"]);
  const qc = useQueryClient();

  const [expanded, setExpanded] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const isLong = questionContent.length > MAX_PREVIEW_LEN;
  const previewText = useMemo(
    () =>
      isLong
        ? questionContent.slice(0, MAX_PREVIEW_LEN).trimEnd() + "..."
        : questionContent,
    [isLong, questionContent]
  );
  const displayedText = expanded ? questionContent : previewText;

  const postAnswer = useCallback(
    async (vars: { qnaId: number; content: string }) => {
      if (!lectureId) throw new Error("lectureId가 없습니다.");
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/lectures/${lectureId}/qna/${vars.qnaId}/answer`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: vars.content }),
        }
      );
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `답변 등록 실패 (status ${res.status})`);
      }
    },
    [lectureId]
  );

  const { mutateAsync, isPending } = useMutation({
    mutationFn: postAnswer,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["lectureQna", lectureId] });
      setDraft("");
    },
  });

  const handleSubmit = useCallback(async () => {
    const trimmed = draft.trim();
    if (!trimmed || isPending) return;
    await mutateAsync({ qnaId: id, content: trimmed });
  }, [draft, id, isPending, mutateAsync]);

  const handleTextareaKeyDown: React.KeyboardEventHandler<
    HTMLTextAreaElement
  > = (e) => {
    const metaEnter =
      (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "enter";
    if (metaEnter) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <li className="list-none rounded-20 bg-white p-[1rem]">
      <article className="flex flex-col gap-[0.75rem]">
        <header
          className="flex cursor-pointer items-center justify-between"
          aria-expanded={expanded}
        >
          <div className="flex items-center gap-[0.5rem]">
            <h3 className="typo-body-4">{questionTitle}</h3>
            {isAnswered ? (
              <GradationChip>
                <span className="typo-label-3 text-main-600">답변 완료</span>
              </GradationChip>
            ) : (
              <div className="typo-label-3 flex items-center rounded-10 border-[.0625rem] border-gray-400 bg-gray-100 px-[0.4rem] py-[0.2rem] text-gray-600">
                미답변
              </div>
            )}
          </div>
          <time className="typo-label-3 text-gray-500">
            {formatDate(createdAt, "-")}
          </time>
        </header>

        {/* 메타 */}
        <div className="flex justify-between">
          <div className="typo-label-3 text-gray-800">
            작성자: {studentName}
          </div>
        </div>

        {/* 질문 내용 */}
        <div className="typo-label-2 text-gray-700">
          <span className="typo-label-1 leading-normal">{displayedText}</span>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="typo-label-2 ml-[4px] cursor-pointer text-main-600"
            >
              {expanded ? "접기" : "더보기"}
            </button>
          )}
        </div>

        {/* 기존 답변(있으면) */}
        {answer && (
          <article className="flex flex-col gap-[0.5rem] rounded-xl border border-gray-200 bg-gray-100 p-[1rem]">
            <header className="flex justify-between">
              <div className="typo-label-3">
                <span className="typo-label-5">내 답변</span>
              </div>
              {answeredAt && (
                <time className="text-xs text-gray-500">
                  {formatDate(answeredAt, "-")}
                </time>
              )}
            </header>
            <div className="typo-label-1 leading-normal text-gray-700">
              {answer}
            </div>
          </article>
        )}

        {!answer && expanded && (
          <section className="rounded-16 rounded-[6px] border border-gray-200 bg-gray-100">
            <header className="flex items-center justify-between px-[0.875rem] py-[0.5rem]">
              <button
                type="button"
                onClick={() => setEditorOpen((v) => !v)}
                className="typo-label-0 cursor-pointer text-main-600"
                aria-expanded={editorOpen}
              >
                {editorOpen ? "닫기" : "답변 작성하기"}
              </button>
            </header>

            {editorOpen && (
              <div className="flex flex-col gap-[0.5rem] px-[0.875rem] pb-[0.875rem]">
                <textarea
                  className="min-h-[6.5rem] w-full resize-none rounded-[0.5rem] border border-gray-300 bg-white p-[0.75rem] outline-none"
                  placeholder="학생에게 도움이 되도록 구체적으로 답변을 작성해주세요."
                  maxLength={2000}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                />
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-[0.5rem]">
                    <button
                      type="button"
                      onClick={() => setDraft("")}
                      className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-gray-200 bg-white px-[1rem] py-[0.5rem] text-gray-500 shadow-bg hover:bg-gray-100 focus:outline-none"
                      disabled={isPending || draft.length === 0}
                    >
                      지우기
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSubmit()}
                      className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-300 to-main-200 px-[1rem] py-[0.5rem] text-white shadow-main"
                      disabled={isPending || draft.trim().length === 0}
                    >
                      {isPending ? "작성 중..." : "답변 등록"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </article>
    </li>
  );
};

export default InstructorQuestionItem;
