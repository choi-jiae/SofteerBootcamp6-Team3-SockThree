// Date 객체 format과 관련한 함수
export const formatDate = (
  dateInput: Date | string | number,
  delimiter: "-" | ".",
  fullYear = false
) => {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }

  const year = String(date.getFullYear()).slice(fullYear ? 0 : -2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return [year, month, day].join(delimiter);
};

/**
 * 입력된 날짜가 마감일 이후인지 확인하는 함수
 * @param endDate - 마감일
 * @param date - 비교할 날짜 (기본값: 현재 날짜)
 * @returns {boolean} - date가 endDate 이후면 true, 아니면 false
 */
export const isAfterEndDate = (
  endDate: Date | string | number,
  date?: Date | string | number
): boolean => {
  const endDateObj = endDate instanceof Date ? endDate : new Date(endDate);

  let dateObj;
  if (date === undefined) {
    dateObj = new Date();
  } else {
    dateObj = date instanceof Date ? date : new Date(date);
  }

  return dateObj.getTime() > endDateObj.getTime();
};
