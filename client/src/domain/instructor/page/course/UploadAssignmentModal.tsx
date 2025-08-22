import {
  useCreateAssignment,
  type AssignmentCreateRequest,
} from "@/domain/instructor/api/assignments";
import Modal from "@/shared/components/Modal";

import { useState } from "react";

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

  const getMinDate = () => {
    const today = new Date().toISOString().split("T")[0];
    const courseStart = startDate || today;
    return courseStart > today ? courseStart : today;
  };

  // 유효성 검사 함수
  const validateForm = () => {
    const newErrors = {
      title: "",
      content: "",
      dueDate: "",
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
    createAssignment
      .mutateAsync({
        request: {
          title,
          content,
          dueDateTime: new Date(dueDate + "T23:59:59").toISOString(),
          lectureId,
        } as AssignmentCreateRequest,
        file,
      })
      .then(() => {
        closeModal();
      })
      .catch((error) => {
        console.error("과제 업로드 실패:", error);
        alert("과제 업로드에 실패했습니다. 다시 시도해주세요.");
      });
    closeModal();

    // 폼 초기화
    setTitle("");
    setContent("");
    setFile(null);
    setDueDate("");
    setErrors({ title: "", content: "", dueDate: "" });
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

  return (
    <Modal ref={modalRef}>
      <div className="flex w-[31.25rem] flex-col gap-5 p-6">
        <h2 className="typo-label-1 text-gray-900">과제 업로드 하기</h2>
        <hr className="mb-4 h-[.0625rem] w-full text-gray-300" />
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* 과제 제목 */}
          <div>
            <label
              htmlFor="title"
              className="typo-body-3 mb-2 block font-medium text-gray-700"
            >
              과제 제목
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={handleTitleChange}
              className={`w-full rounded-md border px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-main-500 focus:outline-none ${
                errors.title ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="과제 제목을 입력하세요"
              required
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          {/* 과제 설명 */}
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

          {/* 마감일 */}
          <div>
            <label
              htmlFor="dueDate"
              className="typo-body-3 mb-2 block font-medium text-gray-700"
            >
              마감일
            </label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={handleDueDateChange}
              min={getMinDate()}
              max={endDate}
              className={`w-full rounded-md border px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-main-500 focus:outline-none ${
                errors.dueDate ? "border-red-500" : "border-gray-300"
              }`}
              required
            />
            {errors.dueDate && (
              <p className="mt-1 text-sm text-red-500">{errors.dueDate}</p>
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

export default UploadAssignmentModal;
