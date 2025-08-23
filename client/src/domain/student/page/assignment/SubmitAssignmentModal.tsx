import { useCreateSubmission } from "@/domain/student/api/assignments";
import Modal from "@/shared/components/Modal";

import { useState } from "react";

interface SubmitAssignmentProps {
  modalRef: React.RefObject<HTMLDialogElement | null>;
  closeModal: () => void;
  assignmentId: number;
  assignmentTitle?: string;
  assignmentContent?: string;
  assignmentDueDate?: string;
}

const SubmitAssignmentModal = ({
  modalRef,
  closeModal,
  assignmentId,
  assignmentTitle,
  assignmentContent,
  assignmentDueDate,
}: SubmitAssignmentProps) => {
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const createSubmission = useCreateSubmission(assignmentId);

  // 에러 상태 관리
  const [errors, setErrors] = useState({
    title: "",
    content: "",
    dueDate: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
  };

  // 유효성 검사 함수
  const validateForm = () => {
    const newErrors = {
      title: "",
      content: "",
      dueDate: "",
    };

    // 내용 검사
    if (!content.trim()) {
      newErrors.content = "과제 설명을 입력해주세요.";
    }

    // 파일 검사
    if (!file) {
      newErrors.content = "과제 파일을 업로드해주세요.";
    }
    setErrors(newErrors);
    return !newErrors.title && !newErrors.content && !newErrors.dueDate;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    if (!file) return;

    try {
      await createSubmission.mutateAsync({ content, file });
      closeModal();
    } catch (error) {
      console.error("과제 제출 실패:", error);
    }

    closeModal();

    // 폼 초기화

    setContent("");
    setFile(null);

    setErrors({ title: "", content: "", dueDate: "" });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (errors.content) {
      setErrors((prev) => ({ ...prev, content: "" }));
    }
  };

  return (
    <Modal ref={modalRef}>
      <div className="flex w-[31.25rem] flex-col gap-5 p-6">
        <h2 className="typo-label-1 text-gray-900">과제 업로드 하기</h2>
        <hr className="mb-4 h-[.0625rem] w-full text-gray-300" />
        {/* 제출해야 할 과제에 대한 설명 */}
        <div>
          <div className="mb-2">
            <h2 className="typo-body-2 mb-2 font-medium text-gray-700">
              {assignmentTitle || "과제 제목이 없습니다."}
            </h2>
            <p className="typo-label-2 text-gray-500">
              마감일: {assignmentDueDate || "마감일이 설정되지 않았습니다."}
            </p>
          </div>
          <p className="typo-body-3 text-gray-600">
            {assignmentContent || "과제 내용이 없습니다."}
          </p>
        </div>
        <hr className="my-4 h-[.0625rem] w-full text-gray-400" />
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* 제출할 과제 */}
          <div>
            <label
              htmlFor="content"
              className="typo-body-3 mb-2 block font-medium text-gray-700"
            >
              과제 설명
            </label>
            <textarea
              id="content"
              value={content}
              onChange={handleContentChange}
              rows={4}
              className={`w-full resize-none rounded-md border px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-main-500 focus:outline-none ${
                errors.content ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="과제에 대한 설명을 입력하세요"
              required
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-500">{errors.content}</p>
            )}
          </div>

          {/* 파일 업로드 */}
          <div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="file"
                className="typo-body-2 mb-2 block font-medium text-gray-700"
              >
                과제 파일
              </label>
              <div className="relative">
                <input
                  type="file"
                  id="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.hwp,.zip,.rar"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("file")?.click()}
                  className="cursor-pointer rounded-md border bg-white px-3 py-2 text-gray-700 outline-main-400 hover:bg-gray-50"
                >
                  파일 선택하기
                </button>
              </div>
            </div>
            {file && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-gray-50 p-2">
                <span className="typo-label-2 text-gray-700">{file.name}</span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="typo-label-2 text-red-500 hover:text-red-700"
                >
                  제거
                </button>
              </div>
            )}
          </div>

          {/* 버튼 */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="typo-body-2 rounded-md bg-gray-200 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-300"
            >
              취소
            </button>
            <button
              type="submit"
              className="typo-body-2 rounded-md bg-main-600 px-4 py-2 text-white transition-colors hover:bg-main-700"
              onClick={handleSubmit}
            >
              업로드
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default SubmitAssignmentModal;
