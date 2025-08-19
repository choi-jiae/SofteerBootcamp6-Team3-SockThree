// 서버의 enum과 클라이언트의 enum을 매핑하는 유틸리티 함수

import { LEVEL } from "@/shared/contstant/levels";

export const getLevelValue = (level?: string) => {
  return (
    LEVEL[level as keyof typeof LEVEL] || {
      title: "알 수 없음",
      description: "해당 레벨에 대한 정보가 없습니다.",
    }
  );
};
