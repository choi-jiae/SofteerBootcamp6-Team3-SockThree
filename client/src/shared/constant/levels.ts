export type LevelType = keyof typeof LEVEL;

export const LEVEL = {
  BEGINNER: {
    title: "입문",
    description: "이 분야를 처음 배우는 사람을 위한 단계예요.",
  },
  NOVICE: {
    title: "초급",
    description: "아주 쉬운 내용부터 천천히 익혀요.",
  },
  INTERMEDIATE: {
    title: "중급",
    description: "기본은 알고, 조금 더 배워가는 단계예요.",
  },
  ADVANCED: {
    title: "고급",
    description: "대부분 잘 알고, 깊이 있게 배우는 단계예요.",
  },
  EXPERT: {
    title: "전문가",
    description: "거의 다 알고, 타인에게도 알려줄 수 있어요.",
  },
} as const;
