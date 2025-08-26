import { useEffect } from "react";
import { useBlocker } from "react-router";

export function useConfirmBackNavigation(shouldBlock: boolean) {
  const blocker = useBlocker(
    ({ historyAction }) => shouldBlock && historyAction === "POP"
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      const confirmLeave = window.confirm(
        "작성 중인 내용이 사라집니다. 정말 페이지를 떠나시겠습니까?"
      );

      if (confirmLeave) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    }
  }, [blocker]);
}
