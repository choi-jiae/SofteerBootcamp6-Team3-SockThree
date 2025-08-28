// 서버의 enum과 클라이언트의 enum을 매핑하는 유틸리티 함수

import { LEVEL } from "@/shared/constant/levels";
import { DAY_OF_WEEK } from "@/shared/constant/dayOfWeek";
import { ORDER_OF_WEEK } from "@/shared/constant/orderOfWeek";

export const getLevelValue = (level?: string) => {
  return (
    LEVEL[level as keyof typeof LEVEL] || {
      title: "알 수 없음",
      description: "해당 레벨에 대한 정보가 없습니다.",
    }
  );
};

export const getDayValue = (type: "summary" | "title", day?: string[]) => {
  return (
    day?.map((d) => DAY_OF_WEEK[d as keyof typeof DAY_OF_WEEK][type]) || []
  );
};

export const getOrderedDays = (days: string[]) => {
  const dayValue = getDayValue("summary", days);
  return [...new Set(dayValue)].sort(
    (a, b) => ORDER_OF_WEEK.indexOf(a) - ORDER_OF_WEEK.indexOf(b)
  );
};
