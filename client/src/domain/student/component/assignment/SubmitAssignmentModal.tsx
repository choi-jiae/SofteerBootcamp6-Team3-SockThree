import { useCreateSubmission } from "@/domain/student/api/assignments";
import Modal from "@/shared/components/Modal";

import { useRef, useState } from "react";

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
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  // 에러 상태 관리
  const [errors, setErrors] = useState({
    title: "",
    content: "",
    file: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    uploadInputRef.current!.value = "";
    if (errors.file) {
      setErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  // 유효성 검사 함수
  const validateForm = () => {
    const newErrors = {
      title: "",
      content: "",
      file: "",
    };

    // 내용 검사
    if (!content.trim()) {
      newErrors.content = "과제 설명을 입력해주세요.";
    }

    // 파일 검사
    if (!file) {
      newErrors.file = "과제 파일을 업로드해주세요.";
    }
    setErrors(newErrors);
    return !newErrors.title && !newErrors.content && !newErrors.file;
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

    setErrors({ title: "", content: "", file: "" });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (errors.content) {
      setErrors((prev) => ({ ...prev, content: "" }));
    }
  };

  const handleCancel = () => {
    closeModal();
    // 폼 초기화
    setContent("");
    setFile(null);
    setErrors({ title: "", content: "", file: "" });
  };

  const handleFileRemove = () => {
    setFile(null);
    const fileInput = document.getElementById("file");
    if (fileInput && fileInput instanceof HTMLInputElement) {
      fileInput.value = "";
    }
  };

  return (
    <>
      <Modal ref={modalRef}>
        <div className="w-[36rem] max-w-[90vw] rounded-xl border border-gray-100 bg-white shadow-xl">
          {/* 헤더 */}
          <div className="border-b border-gray-100 p-6">
            <div className="mb-2 flex items-center gap-3">
              <h2 className="typo-title-5 text-gray-900">과제 제출 하기</h2>
            </div>
            <p className="typo-label-2 text-gray-600">
              과제에 대한 간단한 설명과 함께 파일을 첨부하세요.
            </p>
          </div>

          {/* 과제 정보 */}
          <div className="bg-gray-50 p-6">
            <div className="rounded-lg border-gray-200 bg-white p-5">
              <div className="mb-3">
                <h3 className="typo-body-1 mb-2 font-medium text-gray-900">
                  {assignmentTitle || "과제 제목이 없습니다."}
                </h3>
                <p className="typo-label-2 text-gray-500">
                  마감일: {assignmentDueDate || "마감일이 설정되지 않았습니다."}
                </p>
              </div>
              <p className="typo-body-5 leading-relaxed text-gray-600">
                {assignmentContent || "과제 내용이 없습니다."}
              </p>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* 제출할 과제 */}
              <div>
                <label
                  htmlFor="content"
                  className="typo-body-3 mb-2 block font-medium text-gray-700"
                >
                  과제 설명 *
                </label>
                <textarea
                  id="content"
                  value={content}
                  onChange={handleContentChange}
                  rows={4}
                  className={`w-full resize-none rounded-lg border px-4 py-3 transition-all focus:border-main-500 focus:outline-none ${
                    errors.content
                      ? "border-red-300"
                      : "border-gray-200 hover:border-gray-300 focus:bg-white"
                  }`}
                  placeholder="과제에 대한 설명을 입력하세요"
                />
                {errors.content && (
                  <p className="typo-caption text-red-600">{errors.content}</p>
                )}
              </div>

              {/* 파일 업로드 */}
              <div>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="file"
                    className="typo-body-3 mb-2 block font-medium text-gray-700"
                  >
                    과제 파일 *
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => document.getElementById("file")?.click()}
                      className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
                    >
                      파일 선택하기
                    </button>
                  </div>
                  {errors.file && (
                    <p className="typo-caption text-red-600">{errors.file}</p>
                  )}
                </div>
                {file && (
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-gray-50 p-3">
                    <span className="typo-label-2 text-gray-700">
                      {file.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleFileRemove}
                      className="typo-label-2 text-red-500 transition-colors hover:text-red-700"
                    >
                      제거
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 버튼 영역 */}
            <div className="border-t border-gray-100 p-6">
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="typo-body-3 rounded-lg border border-gray-200 bg-white px-6 py-3 text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={createSubmission.isPending}
                  className="typo-body-3 inline-flex items-center gap-2 rounded-lg bg-main-600 px-6 py-3 text-white transition-colors hover:bg-main-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {createSubmission.isPending ? "업로드 중..." : "업로드"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </Modal>
      <input
        type="file"
        id="file"
        ref={uploadInputRef}
        onChange={handleFileChange}
        hidden
        accept=".pdf,.doc,.docx,.hwp,.zip,.rar,.png,.jpg,.jpeg"
      />
    </>
  );
};

export default SubmitAssignmentModal;
