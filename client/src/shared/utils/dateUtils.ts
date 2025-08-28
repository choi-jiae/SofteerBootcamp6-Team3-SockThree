// Date 객체 format과 관련한 함수
export const formatDate = (
  dateInput: Date | string | number | undefined | null,
  delimiter: "-" | ".",
  fullYear = false
) => {
  const date = dateInput ? new Date(dateInput) : new Date();

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }

  const year = String(date.getFullYear()).slice(fullYear ? 0 : -2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return [year, month, day].join(delimiter);
};

// dday 계산 함수
export const calculateDDay = (
  targetDate: Date | string | number | undefined
) => {
  const today = new Date();
  const target = targetDate ? new Date(targetDate) : new Date();

  if (isNaN(target.getTime())) {
    throw new Error("Invalid target date");
  }

  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};

// before 계산 함수
/**
 * targetDate가 cmp보다 이전인지 여부를 반환
 * @param targetDate 비교할 날짜 (Date | string | number | undefined)
 * @param cmp 비교 기준 날짜 (Date | string | number | undefined)
 */

export const isBeforeDay = (
  targetDate: Date | string | number | undefined,
  cmp?: Date | string | number
): boolean => {
  const target = targetDate ? new Date(targetDate) : new Date();
  const compareTo = cmp ? new Date(cmp) : new Date();

  return target.getTime() < compareTo.getTime();
};

// after 계산 함수
export const isAfterDay = (
  targetDate: Date | string | number | undefined,
  cmp?: Date | string | number
): boolean => {
  const target = targetDate ? new Date(targetDate) : new Date();
  const compareTo = cmp ? new Date(cmp) : new Date();

  return target.getTime() > compareTo.getTime();
};
