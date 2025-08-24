import React, { useState } from "react";
import { useCreateQuestion } from "@/domain/student/api/qna.ts";
import { useNumberParams } from "@/shared/hook/useNumberParams.ts";

const QuestionForm = () => {
  const { mutate: onSubmit } = useCreateQuestion();
  const { courseId: lectureId } = useNumberParams(["courseId"]);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const body = {
      questionTitle: title,
      questionContent: content,
    };

    return onSubmit(
      {
        lectureId: lectureId ?? 0,
        ...body,
      },
      {
        onSuccess: () => {
          setTitle("");
          setContent("");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} aria-label="질문 작성 폼">
      <div className="my-[8px] flex flex-col rounded-20 border border-gray-200 bg-white p-[1.2em]">
        <div className="flex flex-col gap-[0.7rem]">
          <label htmlFor="q-title" className="typo-label-0 text-gray-700">
            제목
          </label>
          <input
            id="q-title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="질문 제목을 입력하세요"
            required
            className="typo-label-5 block w-full rounded-md border border-gray-300 p-2 focus:outline-none"
          />
          <label htmlFor="q-content" className="typo-label-0 text-gray-700">
            내용
          </label>
          <textarea
            id="q-content"
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="질문 내용을 입력하세요"
            rows={6}
            required
            className="typo-label-5 block w-full resize-none rounded-md border border-gray-300 p-2 focus:outline-none"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          className="typo-label-0 w-fit cursor-pointer rounded-10 border-[1px] border-blue-200 bg-gradient-to-l from-blue-400 to-main-300 px-[1rem] py-[0.5rem] text-white shadow-main"
        >
          등록
        </button>
      </div>
    </form>
  );
};

export default QuestionForm;
