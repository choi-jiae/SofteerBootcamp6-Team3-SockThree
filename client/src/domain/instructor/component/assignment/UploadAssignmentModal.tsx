import {
  useCreateAssignment,
  type AssignmentCreateRequest,
} from "@/domain/instructor/api/assignments";
import Modal from "@/shared/components/Modal";

import { useRef, useState } from "react";

interface UploadAssignmentProps {
  modalRef: React.RefObject<HTMLDialogElement | null>;
  closeModal: () => void;
  startDate?: string;
  endDate?: string;
  lectureId: number;
}

const UploadAssignmentModal = ({
  modalRef,
  closeModal,
  startDate,
  endDate,
  lectureId,
}: UploadAssignmentProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dueDate, setDueDate] = useState("");
  const createAssignment = useCreateAssignment(lectureId);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // 에러 상태 관리
  const [errors, setErrors] = useState({
    title: "",
    content: "",
    dueDate: "",
    file: "",
  });

  const handleCancel = () => {
    resetForm();
    closeModal();
  };

  const resetForm = () => {
    setTitle("");
    setContent("");
    setFile(null);
    setDueDate("");
    setErrors({ title: "", content: "", dueDate: "", file: "" });

    if (fileInputRef.current) fileInputRef.current.files = null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    fileInputRef.current!.value = "";
  };

  const getMinDate = () => {
    const todayDate = new Date();
    todayDate.setDate(todayDate.getDate() + 1);
    const tomorrow = todayDate.toISOString().split("T")[0];
    const courseStart = startDate || tomorrow;
    return courseStart > tomorrow ? courseStart : tomorrow;
  };

  // 유효성 검사 함수
  const validateForm = () => {
    const newErrors = {
      title: "",
      content: "",
      dueDate: "",
      file: "",
    };

    // 제목 검사
    if (!title.trim()) {
      newErrors.title = "과제 제목을 입력해주세요.";
    }

    // 내용 검사
    if (!content.trim()) {
      newErrors.content = "과제 설명을 입력해주세요.";
    }

    // 마감일 검사
    if (!dueDate) {
      newErrors.dueDate = "마감일을 선택해주세요.";
    } else {
      const selectedDate = new Date(dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        newErrors.dueDate = "마감일은 오늘 이후의 날짜여야 합니다.";
      }

      if (startDate && selectedDate < new Date(startDate)) {
        newErrors.dueDate = "마감일은 강좌 시작일 이후여야 합니다.";
      }

      if (endDate && selectedDate > new Date(endDate)) {
        newErrors.dueDate = "마감일은 강좌 종료일 이전이어야 합니다.";
      }
    }

    // 파일 검사
    if (!file) {
      newErrors.file = "과제 파일을 업로드해주세요.";
    }
    setErrors(newErrors);
    return (
      !newErrors.title &&
      !newErrors.content &&
      !newErrors.dueDate &&
      !newErrors.file
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!file) return;
    try {
      createAssignment.mutateAsync({
        request: {
          lectureId,
          title,
          content,
          dueDateTime: new Date(dueDate + "T23:59:59").toISOString(),
        } as AssignmentCreateRequest,
        file,
      });
      resetForm();
      closeModal();
    } catch (error) {
      console.error("과제 업로드 실패:", error);
      alert("과제 업로드에 실패했습니다. 다시 시도해주세요.");
    }

    closeModal();
  };

  // 필드 변경 시 해당 에러 제거
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    if (errors.title) {
      setErrors((prev) => ({ ...prev, title: "" }));
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (errors.content) {
      setErrors((prev) => ({ ...prev, content: "" }));
    }
  };

  const handleDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDueDate(e.target.value);
    if (errors.dueDate) {
      setErrors((prev) => ({ ...prev, dueDate: "" }));
    }
  };

  const handleFileInputClick = () => {
    fileInputRef.current?.click();

    if (errors.file) {
      setErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  const handleFileRemove = () => {
    setFile(null);
  };

  return (
    <>
      <Modal ref={modalRef}>
        <div className="w-[36rem] max-w-[90vw] rounded-xl border border-gray-100 bg-white shadow-xl">
          {/* 헤더 */}
          <div className="border-b border-gray-100 p-6">
            <div className="mb-2 flex items-center gap-3">
              <h2 className="typo-title-5 text-gray-900">새 과제 만들기</h2>
            </div>
            <p className="typo-label-2 text-gray-600">
              학생들에게 과제를 배정하고 파일을 첨부하세요.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* 과제 제목 */}
              <div>
                <label
                  htmlFor="title"
                  className="typo-body-3 mb-2 block font-medium text-gray-700"
                >
                  과제 제목 *
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={handleTitleChange}
                  className={`w-full rounded-lg border px-4 py-3 transition-all focus:border-main-500 focus:outline-none ${
                    errors.title
                      ? "border-red-300"
                      : "border-gray-200 hover:border-gray-300 focus:bg-white"
                  }`}
                  placeholder="과제 제목을 입력해주세요."
                />
                {errors.title && (
                  <div className="mt-2 flex items-center gap-2">
                    <p className="typo-caption text-red-600">{errors.title}</p>
                  </div>
                )}
              </div>

              {/* 과제 설명 */}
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
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200 hover:border-gray-300 focus:bg-white"
                  }`}
                  placeholder="과제에 대한 상세한 설명을 입력해주세요."
                />
                {errors.content && (
                  <div className="mt-2 flex items-center gap-2">
                    <p className="typo-caption text-red-600">
                      {errors.content}
                    </p>
                  </div>
                )}
              </div>

              {/* 마감일 */}
              <div>
                <label
                  htmlFor="dueDate"
                  className="typo-body-3 mb-2 block font-medium text-gray-700"
                >
                  마감일 *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    id="dueDate"
                    value={dueDate}
                    onChange={handleDueDateChange}
                    min={getMinDate()}
                    max={endDate}
                    className={`w-full rounded-lg border px-4 py-3 transition-all focus:border-main-500 focus:outline-none ${
                      errors.dueDate
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 hover:border-gray-300 focus:bg-white"
                    }`}
                    required
                  />
                </div>
                {errors.dueDate && (
                  <div className="mt-2 flex items-center gap-2">
                    <p className="typo-caption text-red-600">
                      {errors.dueDate}
                    </p>
                  </div>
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
                      onClick={handleFileInputClick}
                      className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
                    >
                      파일 선택하기
                    </button>
                  </div>
                  {errors.file && (
                    <div className="mt-2 flex items-center gap-2">
                      <p className="typo-caption text-red-600">{errors.file}</p>
                    </div>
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
                  disabled={createAssignment.isPending}
                  className="typo-body-3 inline-flex items-center gap-2 rounded-lg bg-main-600 px-6 py-3 text-white transition-colors hover:bg-main-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {createAssignment.isPending ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      업로드 중...
                    </>
                  ) : (
                    <>과제 업로드</>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </Modal>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        hidden
        accept=".pdf,.doc,.docx,.hwp,.zip,.rar"
      />
    </>
  );
};

export default UploadAssignmentModal;
