import { truncateToMaxLength } from "@/shared/utils/textUtils";
import { useEffect, useState } from "react";

export const useUpdateChapterTitle = (initialTitle = "") => {
  const [contentsTitle, setContentsTitle] = useState(initialTitle);
  const contentsTitleMaxLength = 30;

  useEffect(() => {
    setContentsTitle(initialTitle);
  }, [initialTitle]);

  // 목차명 수정
  const handleContentsTitleChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { value } = event.target;
    const truncatedValue = truncateToMaxLength(value, contentsTitleMaxLength);
    event.target.value = truncatedValue;
    setContentsTitle(truncatedValue);
  };

  // 목차명 업데이트
  const updateTitle = (newTitle: string) => {
    setContentsTitle(newTitle);
  };

  const resetTitle = () => {
    setContentsTitle("");
  };

  return {
    contentsTitle,
    contentsTitleMaxLength,
    handleContentsTitleChange,
    updateTitle,
    resetTitle,
  };
};
