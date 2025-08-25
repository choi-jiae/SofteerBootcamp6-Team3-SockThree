import { useEffect } from "react";
import { useNavigate } from "react-router";

export const usePreventLeave = () => {
  const navigate = useNavigate();
  const handlePopState = () => {
    const confirmLeave = window.confirm(
      "뒤로 가시면 작성한 내용이 사라집니다. 이동하시겠습니까?"
    );
    if (!confirmLeave) {
      history.pushState(null, "", location.href);
      return;
    }
    navigate(-2);
  };

  useEffect(() => {
    // window.addEventListener("beforeunload", handleBeforeUnload);
    history.pushState(null, "", location.href);
    window.addEventListener("popstate", handlePopState);

    return () => {
      // window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);
};
